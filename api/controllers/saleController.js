const Sale = require('../models/SaleModel');
const Product = require('../models/ProductModel');
const { getCategoryName } = require('../utils/categoryMapping');

/**
 * Record a product sale
 */
const recordSale = async (req, res) => {
    try {
        const { productId, quantitySold, saleDate } = req.body;
        const farmerId = req.user._id;

        // Validate input
        if (!productId || !quantitySold || quantitySold <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid product and quantity'
            });
        }

        // Find the product
        const product = await Product.findOne({
            _id: productId,
            farmer: farmerId,
            isActive: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        // Check if enough quantity available
        if (product.quantityAvailable < quantitySold) {
            return res.status(400).json({
                success: false,
                message: `Only ${product.quantityAvailable} ${product.unit} available`
            });
        }

        // Calculate revenue
        const totalRevenue = quantitySold * product.price;

        // Get category name from the category ID
        const categoryName = getCategoryName(product.category);

        // Prepare sale data
        const saleData = {
            farmer: farmerId,
            product: productId,
            productName: product.name,
            category: product.category,
            categoryName: categoryName,
            quantitySold: quantitySold,
            unit: product.unit,
            pricePerUnit: product.price,
            totalRevenue: totalRevenue
        };

        // Add saleDate if provided, otherwise use current date
        if (saleDate) {
            saleData.saleDate = new Date(saleDate);
        }

        // Create sale record
        const sale = new Sale(saleData);

        await sale.save();

        // Update product quantity
        product.quantityAvailable -= quantitySold;
        await product.save();

        return res.status(201).json({
            success: true,
            message: 'Sale recorded successfully',
            sale: sale,
            remainingQuantity: product.quantityAvailable
        });

    } catch (error) {
        console.error('Record sale error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to record sale',
            error: error.message
        });
    }
};

/**
 * Get all sales for a farmer
 */
const getSales = async (req, res) => {
    try {
        const farmerId = req.user._id;
        const { startDate, endDate, limit = 50 } = req.query;

        // Build query
        const query = { farmer: farmerId };

        // Add date filter if provided
        if (startDate || endDate) {
            query.saleDate = {};
            if (startDate) query.saleDate.$gte = new Date(startDate);
            if (endDate) query.saleDate.$lte = new Date(endDate);
        }

        // Fetch sales - sorted by oldest first (ascending order)
        const sales = await Sale.find(query)
            .sort({ saleDate: 1 })
            .limit(parseInt(limit))
            .populate('product', 'name category');

        // Calculate total revenue
        const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalRevenue, 0);

        return res.status(200).json({
            success: true,
            sales: sales,
            totalRevenue: totalRevenue,
            count: sales.length
        });

    } catch (error) {
        console.error('Get sales error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch sales',
            error: error.message
        });
    }
};

/**
 * Get revenue statistics with daily/monthly aggregation
 */
const getRevenueStats = async (req, res) => {
    try {
        const mongoose = require('mongoose');
        const farmerId = new mongoose.Types.ObjectId(req.user._id);
        const { period = 'month' } = req.query; // 'week', 'month', 'year'

        // Calculate date range
        const now = new Date();
        let startDate = new Date();

        switch (period) {
            case 'week':
                startDate.setDate(now.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(now.getMonth() - 1);
                break;
            case 'year':
                startDate.setFullYear(now.getFullYear() - 1);
                break;
            default:
                startDate.setMonth(now.getMonth() - 1);
        }

        // Determine grouping based on period
        let groupBy = {};
        if (period === 'week') {
            // Group by day for week view
            groupBy = {
                year: { $year: '$saleDate' },
                month: { $month: '$saleDate' },
                day: { $dayOfMonth: '$saleDate' }
            };
        } else if (period === 'month') {
            // Group by day for month view
            groupBy = {
                year: { $year: '$saleDate' },
                month: { $month: '$saleDate' },
                day: { $dayOfMonth: '$saleDate' }
            };
        } else if (period === 'year') {
            // Group by month for year view
            groupBy = {
                year: { $year: '$saleDate' },
                month: { $month: '$saleDate' }
            };
        }

        // Aggregate sales data
        const salesData = await Sale.aggregate([
            {
                $match: {
                    farmer: farmerId,
                    saleDate: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: groupBy,
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalQuantity: { $sum: '$quantitySold' },
                    salesCount: { $sum: 1 },
                    products: { $push: '$productName' }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
            }
        ]);

        // Get top selling products
        const topProducts = await Sale.aggregate([
            {
                $match: {
                    farmer: farmerId,
                    saleDate: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: '$productName',
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalQuantity: { $sum: '$quantitySold' },
                    salesCount: { $sum: 1 }
                }
            },
            {
                $sort: { totalRevenue: -1 }
            },
            {
                $limit: 5
            }
        ]);

        // Calculate overall stats
        const overallStats = await Sale.aggregate([
            {
                $match: {
                    farmer: farmerId,
                    saleDate: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalSales: { $sum: 1 },
                    avgSaleValue: { $avg: '$totalRevenue' }
                }
            }
        ]);

        // Get revenue by category
        const categoryRevenue = await Sale.aggregate([
            {
                $match: {
                    farmer: farmerId,
                    saleDate: { $gte: startDate }
                }
            },
            {
                $addFields: {
                    categoryDisplay: {
                        $ifNull: ['$categoryName', 'Other']
                    }
                }
            },
            {
                $group: {
                    _id: '$categoryDisplay',
                    totalRevenue: { $sum: '$totalRevenue' },
                    totalQuantity: { $sum: '$quantitySold' },
                    salesCount: { $sum: 1 }
                }
            },
            {
                $sort: { totalRevenue: -1 }
            }
        ]);

        return res.status(200).json({
            success: true,
            period: period,
            startDate: startDate,
            endDate: now,
            dailyData: salesData,
            topProducts: topProducts,
            categoryRevenue: categoryRevenue,
            overallStats: overallStats[0] || {
                totalRevenue: 0,
                totalSales: 0,
                avgSaleValue: 0
            },
            groupingType: period === 'year' ? 'monthly' : 'daily'
        });

    } catch (error) {
        console.error('Get revenue stats error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch revenue statistics',
            error: error.message
        });
    }
};

/**
 * Update old sales with category information
 */
const updateSalesCategories = async (req, res) => {
    try {
        const farmerId = req.user._id;

        // Find all sales without category information
        const salesWithoutCategory = await Sale.find({
            farmer: farmerId,
            $or: [
                { category: { $exists: false } },
                { category: null },
                { categoryName: { $exists: false } },
                { categoryName: null }
            ]
        }).populate('product');

        let updatedCount = 0;
        let failedCount = 0;

        for (const sale of salesWithoutCategory) {
            try {
                if (sale.product && sale.product.category) {
                    const categoryName = getCategoryName(sale.product.category);
                    sale.category = sale.product.category;
                    sale.categoryName = categoryName;
                    await sale.save();
                    updatedCount++;
                } else {
                    // Product might be deleted, try to infer from product name
                    const productName = sale.productName.toLowerCase();
                    let inferredCategory = 'other';
                    let inferredCategoryName = 'Other';

                    // Infer category based on product name
                    // Fruits
                    if (productName.includes('apple') || productName.includes('mango') || 
                        productName.includes('banana') || productName.includes('orange') ||
                        productName.includes('grape') || productName.includes('fruit') ||
                        productName.includes('strawberry') || productName.includes('watermelon') ||
                        productName.includes('papaya') || productName.includes('guava') ||
                        productName.includes('pomegranate') || productName.includes('pineapple')) {
                        inferredCategory = 'fruits';
                        inferredCategoryName = 'Fruits';
                    } 
                    // Vegetables
                    else if (productName.includes('tomato') || productName.includes('potato') ||
                               productName.includes('onion') || productName.includes('carrot') ||
                               productName.includes('vegetable') || productName.includes('cabbage') ||
                               productName.includes('cauliflower') || productName.includes('brinjal') ||
                               productName.includes('eggplant') || productName.includes('spinach') ||
                               productName.includes('cucumber') || productName.includes('peas') ||
                               productName.includes('pepper') || productName.includes('capsicum') ||
                               productName.includes('lettuce') || productName.includes('radish')) {
                        inferredCategory = 'vegetables';
                        inferredCategoryName = 'Vegetables';
                    } 
                    // Cereals & Grains
                    else if (productName.includes('wheat') || productName.includes('rice') ||
                               productName.includes('barley') || productName.includes('maize') ||
                               productName.includes('grain') || productName.includes('cereal') ||
                               productName.includes('corn') || productName.includes('millet') ||
                               productName.includes('oats') || productName.includes('rye')) {
                        inferredCategory = 'cereals';
                        inferredCategoryName = 'Cereals & Grains';
                    } 
                    // Pulses & Legumes
                    else if (productName.includes('lentil') || productName.includes('chickpea') ||
                               productName.includes('bean') || productName.includes('pulse') ||
                               productName.includes('dal') || productName.includes('pea') ||
                               productName.includes('gram') || productName.includes('moong') ||
                               productName.includes('urad') || productName.includes('chana')) {
                        inferredCategory = 'pulses';
                        inferredCategoryName = 'Pulses & Legumes';
                    }
                    // Spices
                    else if (productName.includes('turmeric') || productName.includes('chili') ||
                               productName.includes('chilli') || productName.includes('coriander') ||
                               productName.includes('cumin') || productName.includes('spice') ||
                               productName.includes('ginger') || productName.includes('garlic') ||
                               productName.includes('cardamom') || productName.includes('pepper')) {
                        inferredCategory = 'spices';
                        inferredCategoryName = 'Spices & Condiments';
                    }

                    sale.category = inferredCategory;
                    sale.categoryName = inferredCategoryName;
                    await sale.save();
                    updatedCount++;
                }
            } catch (error) {
                console.error(`Failed to update sale ${sale._id}:`, error);
                failedCount++;
            }
        }

        return res.status(200).json({
            success: true,
            message: 'Sales categories updated successfully',
            updatedCount,
            failedCount,
            totalProcessed: salesWithoutCategory.length
        });

    } catch (error) {
        console.error('Update sales categories error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update sales categories',
            error: error.message
        });
    }
};

module.exports = {
    recordSale,
    getSales,
    getRevenueStats,
    updateSalesCategories
};
