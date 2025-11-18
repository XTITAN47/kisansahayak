const express = require('express');
const router = express.Router();
const { recordSale, getSales, getRevenueStats, updateSalesCategories } = require('../controllers/saleController');
const { verifyToken } = require('../utils/authMiddleware');

// All routes require authentication
router.use(verifyToken);

// Record a sale
router.post('/record', recordSale);

// Get all sales
router.get('/', getSales);

// Get revenue statistics
router.get('/stats', getRevenueStats);

// Update old sales with category information
router.post('/update-categories', updateSalesCategories);

module.exports = router;
