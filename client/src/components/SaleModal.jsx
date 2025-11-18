import React, { useState } from 'react';
import './SaleModal.css';

const SaleModal = ({ product, onClose, onConfirm }) => {
    const [quantity, setQuantity] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const qty = parseFloat(quantity);
        
        if (isNaN(qty) || qty <= 0) {
            setError('Please enter a valid quantity');
            return;
        }
        
        if (qty > product.quantityAvailable) {
            setError(`Only ${product.quantityAvailable} ${product.unit} available`);
            return;
        }
        
        setLoading(true);
        setError('');
        
        try {
            await onConfirm(product._id, qty);
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to record sale');
        } finally {
            setLoading(false);
        }
    };

    const calculateRevenue = () => {
        const qty = parseFloat(quantity);
        if (isNaN(qty)) return 0;
        return (qty * product.price).toFixed(2);
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Record Sale</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                
                <div className="modal-body">
                    <div className="product-info">
                        <h3>{product.name}</h3>
                        <p>Available: {product.quantityAvailable} {product.unit}</p>
                        <p>Price: ₹{product.price} per {product.unit}</p>
                    </div>
                    
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="quantity">Quantity Sold ({product.unit})</label>
                            <input
                                type="number"
                                id="quantity"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                placeholder={`Enter quantity in ${product.unit}`}
                                step="0.01"
                                min="0"
                                max={product.quantityAvailable}
                                required
                            />
                        </div>
                        
                        {quantity && (
                            <div className="revenue-preview">
                                <strong>Revenue: ₹{calculateRevenue()}</strong>
                            </div>
                        )}
                        
                        {error && <div className="error-message">{error}</div>}
                        
                        <div className="modal-actions">
                            <button 
                                type="button" 
                                className="btn-cancel" 
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                className="btn-confirm"
                                disabled={loading}
                            >
                                {loading ? 'Recording...' : 'Confirm Sale'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SaleModal;
