import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './RevenueDashboard.css';

const COLORS = ['#27ae60', '#3498db', '#e74c3c', '#f39c12', '#9b59b6'];

const RevenueDashboard = ({ token }) => {
    const [stats, setStats] = useState(null);
    const [sales, setSales] = useState([]);
    const [period, setPeriod] = useState('month');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchRevenueData();
    }, [period]);

    const fetchRevenueData = async () => {
        setLoading(true);
        setError('');
        
        try {
            // Fetch revenue stats
            const statsResponse = await fetch(`/api/sales/stats?period=${period}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (!statsResponse.ok) throw new Error('Failed to fetch stats');
            const statsData = await statsResponse.json();
            
            // Fetch sales list
            const salesResponse = await fetch('/api/sales?limit=20', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (!salesResponse.ok) throw new Error('Failed to fetch sales');
            const salesData = await salesResponse.json();
            
            setStats(statsData);
            setSales(salesData.sales || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const formatChartData = () => {
        if (!stats?.dailyData) return [];
        
        return stats.dailyData.map(item => ({
            date: `${item._id.day}/${item._id.month}`,
            revenue: item.totalRevenue,
            sales: item.salesCount
        }));
    };

    const formatTopProductsData = () => {
        if (!stats?.topProducts) return [];
        
        return stats.topProducts.map(item => ({
            name: item._id,
            revenue: item.totalRevenue,
            quantity: item.totalQuantity
        }));
    };

    if (loading) {
        return <div className="loading">Loading revenue data...</div>;
    }

    if (error) {
        return <div className="error">Error: {error}</div>;
    }

    const overallStats = stats?.overallStats || { totalRevenue: 0, totalSales: 0, avgSaleValue: 0 };

    return (
        <div className="revenue-dashboard">
            <div className="dashboard-header">
                <h1>Revenue Dashboard</h1>
                <select 
                    value={period} 
                    onChange={(e) => setPeriod(e.target.value)}
                    className="period-selector"
                >
                    <option value="week">Last Week</option>
                    <option value="month">Last Month</option>
                    <option value="year">Last Year</option>
                </select>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card revenue">
                    <h3>Total Revenue</h3>
                    <p className="stat-value">₹{overallStats.totalRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div className="stat-card sales">
                    <h3>Total Sales</h3>
                    <p className="stat-value">{overallStats.totalSales}</p>
                </div>
                <div className="stat-card average">
                    <h3>Average Sale</h3>
                    <p className="stat-value">₹{overallStats.avgSaleValue.toFixed(2)}</p>
                </div>
            </div>

            {/* Revenue Trend Chart */}
            <div className="chart-container">
                <h2>Revenue Trend</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={formatChartData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" stroke="#27ae60" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Top Products */}
            <div className="chart-container">
                <h2>Top Selling Products</h2>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={formatTopProductsData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="revenue" fill="#27ae60" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Recent Sales Table */}
            <div className="sales-table-container">
                <h2>Recent Sales</h2>
                <table className="sales-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price/Unit</th>
                            <th>Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sales.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center' }}>
                                    No sales recorded yet
                                </td>
                            </tr>
                        ) : (
                            sales.map(sale => (
                                <tr key={sale._id}>
                                    <td>{new Date(sale.saleDate).toLocaleDateString('en-IN')}</td>
                                    <td>{sale.productName}</td>
                                    <td>{sale.quantitySold} {sale.unit}</td>
                                    <td>₹{sale.pricePerUnit}</td>
                                    <td className="revenue-cell">₹{sale.totalRevenue}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RevenueDashboard;
