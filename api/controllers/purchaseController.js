const mongoose = require('mongoose');
const Sale = require('../models/SaleModel');
const Product = require('../models/ProductModel');
const { getCategoryName } = require('../utils/categoryMapping');

/**
 * @desc    Buy a product from a farmer
 * @route   POST /api/purchases
 * @access  Private (Buyer only)
 *
 * Reduces the product's stock and records a Sale for the farmer, so the
 * purchase shows up in the farmer's revenue dashboard.
 */
const purchaseProduct = async (req, res) => {
    try {
        const { productId } = req.body;
        const quantity = Number(req.body.quantity);

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ success: false, message: 'Invalid product' });
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({ success: false, message: 'Quantity must be greater than 0' });
        }

        // Atomically take the stock, so two buyers can't buy the same units
        const product = await Product.findOneAndUpdate(
            { _id: productId, isActive: true, quantityAvailable: { $gte: quantity } },
            { $inc: { quantityAvailable: -quantity } },
            { new: true }
        );

        if (!product) {
            const existing = await Product.findOne({ _id: productId, isActive: true });
            if (!existing) {
                return res.status(404).json({ success: false, message: 'Product not found' });
            }
            return res.status(400).json({
                success: false,
                message: `Only ${existing.quantityAvailable} ${existing.unit} available`
            });
        }

        try {
            const sale = await Sale.create({
                farmer: product.farmer,
                buyer: req.user._id,
                buyerName: req.user.name,
                product: product._id,
                productName: product.name,
                category: product.category,
                categoryName: getCategoryName(product.category),
                quantitySold: quantity,
                unit: product.unit,
                pricePerUnit: product.price,
                totalRevenue: Math.round(quantity * product.price * 100) / 100
            });

            return res.status(201).json({
                success: true,
                message: 'Purchase successful',
                purchase: sale,
                remainingQuantity: product.quantityAvailable
            });
        } catch (saleError) {
            // Give the stock back if the sale could not be recorded
            await Product.updateOne({ _id: product._id }, { $inc: { quantityAvailable: quantity } });
            throw saleError;
        }
    } catch (error) {
        console.error('Purchase error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to complete purchase',
            error: error.message
        });
    }
};

/**
 * @desc    Get the logged-in buyer's purchase history
 * @route   GET /api/purchases/me
 * @access  Private (Buyer only)
 */
const getMyPurchases = async (req, res) => {
    try {
        const purchases = await Sale.find({ buyer: req.user._id })
            .sort({ saleDate: -1 })
            .populate('farmer', 'name address.city address.state');

        const totalSpent = purchases.reduce((sum, p) => sum + p.totalRevenue, 0);

        return res.status(200).json({
            success: true,
            count: purchases.length,
            totalSpent,
            purchases
        });
    } catch (error) {
        console.error('Get purchases error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch purchases',
            error: error.message
        });
    }
};

module.exports = { purchaseProduct, getMyPurchases };
