import React, { useState } from 'react';
import RevenueDashboard from '../components/RevenueDashboard';

const FarmerDashboard = () => {
    const [activeTab, setActiveTab] = useState('products'); // or whatever your state is
    
    return (
        <div className="farmer-dashboard">
            {/* ...existing navigation... */}
            
            <div className="tabs">
                <button onClick={() => setActiveTab('products')}>My Products</button>
                <button onClick={() => setActiveTab('revenue')}>Revenue</button>
                {/* ...other tabs... */}
            </div>
            
            {activeTab === 'products' && (
                <div>
                    {/* Your existing products display with SOLD buttons */}
                </div>
            )}
            
            {activeTab === 'revenue' && (
                <RevenueDashboard token={yourAuthToken} />
            )}
        </div>
    );
};

export default FarmerDashboard;