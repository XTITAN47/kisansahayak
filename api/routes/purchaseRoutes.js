const express = require('express');
const { purchaseProduct, getMyPurchases } = require('../controllers/purchaseController');
const { verifyToken, isBuyer } = require('../utils/authMiddleware');

const router = express.Router();

router.use(verifyToken, isBuyer);

// Buy a product
router.post('/', purchaseProduct);

// Buyer's purchase history
router.get('/me', getMyPurchases);

module.exports = router;
