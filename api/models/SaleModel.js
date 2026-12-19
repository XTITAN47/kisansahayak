const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
    farmer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    // Set when a buyer purchased through the marketplace; empty when the
    // farmer recorded the sale manually.
    buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        index: true
    },
    buyerName: {
        type: String
    },
    productName: {
        type: String,
        required: true
    },
    category: {
        type: String
    },
    categoryName: {
        type: String
    },
    quantitySold: {
        type: Number,
        required: true,
        min: 0
    },
    unit: {
        type: String,
        required: true
    },
    pricePerUnit: {
        type: Number,
        required: true,
        min: 0
    },
    totalRevenue: {
        type: Number,
        required: true,
        min: 0
    },
    saleDate: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index for faster queries
saleSchema.index({ farmer: 1, saleDate: -1 });

module.exports = mongoose.model('Sale', saleSchema);
