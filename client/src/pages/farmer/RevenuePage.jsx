import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getRevenueStats, getSales } from "../../redux/slices/saleSlice";
import Loader from "../../components/Loader";
import axios from "../../utils/axiosConfig";
import { toast } from "react-toastify";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { FaChartLine, FaShoppingCart, FaMoneyBillWave, FaChartPie } from "react-icons/fa";

const RevenuePage = () => {
  const dispatch = useDispatch();
  const { revenueStats, sales, loading, error } = useSelector((state) => state.sales);
  const [period, setPeriod] = useState('month');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    dispatch(getRevenueStats(period));
    dispatch(getSales({ limit: 20 }));
  }, [dispatch, period]);

  const handleUpdateCategories = async () => {
    if (!window.confirm('This will update all your existing sales with proper category information. Continue?')) {
      return;
    }
    
    setUpdating(true);
    try {
      const { data } = await axios.post('/api/sales/update-categories');
      
      if (data.success) {
        toast.success(`Successfully updated ${data.updatedCount} sales with category information!`);
        // Refresh the data
        dispatch(getRevenueStats(period));
        dispatch(getSales({ limit: 20 }));
      } else {
        toast.error('Failed to update categories: ' + data.message);
      }
    } catch (error) {
      console.error('Error updating categories:', error);
      toast.error('Error updating categories. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const formatChartData = () => {
    if (!revenueStats?.dailyData || revenueStats.dailyData.length === 0) return [];
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return revenueStats.dailyData.map(item => {
      let dateLabel = '';
      
      // Format based on whether it's monthly or daily grouping
      if (revenueStats.groupingType === 'monthly' || !item._id.day) {
        // For yearly view - show month names
        dateLabel = `${monthNames[item._id.month - 1]} ${item._id.year}`;
      } else {
        // For week/month view - show day/month
        dateLabel = `${item._id.day}/${item._id.month}`;
      }
      
      return {
        date: dateLabel,
        revenue: item.totalRevenue,
        sales: item.salesCount,
        fullDate: item._id
      };
    });
  };

  const formatTopProductsData = () => {
    if (!revenueStats?.topProducts) return [];
    
    return revenueStats.topProducts.map(item => ({
      name: item._id,
      revenue: item.totalRevenue,
      quantity: item.totalQuantity
    }));
  };

  const formatPieChartData = () => {
    if (!revenueStats?.categoryRevenue || revenueStats.categoryRevenue.length === 0) return [];
    
    // Filter out any entries with null or empty names and map to chart data
    return revenueStats.categoryRevenue
      .filter(item => item._id && item._id !== 'null' && item._id !== 'undefined')
      .map((item, index) => ({
        name: item._id || 'Other',
        value: item.totalRevenue,
        color: COLORS[index % COLORS.length]
      }));
  };

  const COLORS = ['#27ae60', '#3498db', '#e74c3c', '#f39c12', '#9b59b6', '#16a085', '#2980b9', '#c0392b', '#8e44ad'];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded shadow-lg">
          <p className="font-semibold">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: ₹{entry.value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading && !revenueStats) {
    return <Loader />;
  }

  const overallStats = revenueStats?.overallStats || { 
    totalRevenue: 0, 
    totalSales: 0, 
    avgSaleValue: 0 
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Revenue Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">Track your sales and revenue performance</p>
        </div>
        <div className="flex flex-col md:flex-row gap-3 mt-4 md:mt-0">
          {/* Show update button if pie chart shows only "Other" */}
          {formatPieChartData().length === 1 && formatPieChartData()[0]?.name === 'Other' && (
            <button
              onClick={handleUpdateCategories}
              disabled={updating}
              className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium shadow-md transition-all"
            >
              {updating ? 'Updating...' : 'Fix Categories'}
            </button>
          )}
          <select 
            value={period} 
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border-2 border-green-500 dark:border-green-400 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 cursor-pointer font-medium"
          >
            <option value="week">Last Week</option>
            <option value="month">Last Month</option>
            <option value="year">Last Year</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border-l-4 border-green-500 dark:border-green-400 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Revenue</h3>
            <FaMoneyBillWave className="text-green-500 dark:text-green-400 text-3xl" />
          </div>
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">
            ₹{overallStats.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border-l-4 border-blue-500 dark:border-blue-400 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Sales</h3>
            <FaShoppingCart className="text-blue-500 dark:text-blue-400 text-3xl" />
          </div>
          <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">{overallStats.totalSales}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border-l-4 border-orange-500 dark:border-orange-400 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Average Sale</h3>
            <FaChartLine className="text-orange-500 dark:text-orange-400 text-3xl" />
          </div>
          <p className="text-4xl font-bold text-orange-600 dark:text-orange-400">
            ₹{overallStats.avgSaleValue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      {formatChartData().length > 0 && (
        <>
          {/* Revenue Trend Line Chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl mb-8 shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-white uppercase tracking-wide">
              Revenue Trend
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart 
                data={formatChartData()}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid 
                  strokeDasharray="0" 
                  stroke="#d1d5db" 
                  horizontal={true}
                  vertical={false}
                />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#374151', strokeWidth: 2 }}
                  tickLine={false}
                  angle={0}
                  textAnchor="middle"
                  height={60}
                  interval={0}
                  label={{ 
                    value: 'DAYS', 
                    position: 'insideBottom', 
                    offset: -10,
                    style: { fill: '#374151', fontWeight: 'bold', fontSize: 14 }
                  }}
                />
                <YAxis 
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#374151', strokeWidth: 2 }}
                  tickLine={false}
                  domain={[0, 'auto']}
                  label={{ 
                    value: 'REVENUE (₹)', 
                    angle: -90, 
                    position: 'insideLeft',
                    offset: 10,
                    style: { fill: '#374151', fontWeight: 'bold', fontSize: 14 }
                  }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '2px solid #27ae60',
                    borderRadius: '8px',
                    padding: '10px'
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#374151' }}
                  formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="line"
                  iconSize={20}
                />
                <Line 
                  type="linear" 
                  dataKey="revenue" 
                  stroke="#1e88e5" 
                  strokeWidth={4}
                  name="Revenue"
                  dot={{ 
                    fill: '#1e88e5', 
                    r: 6, 
                    strokeWidth: 3, 
                    stroke: '#fff' 
                  }}
                  activeDot={{ 
                    r: 8, 
                    strokeWidth: 3,
                    fill: '#1e88e5'
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Dual Chart Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Top Products Bar Chart */}
            {formatTopProductsData().length > 0 && (
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 flex items-center text-gray-900 dark:text-white">
                  <FaShoppingCart className="mr-2 text-blue-600 dark:text-blue-400" />
                  Top Selling Products
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={formatTopProductsData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      tick={{ fill: '#666', fontSize: '11px' }}
                    />
                    <YAxis tick={{ fill: '#666' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar 
                      dataKey="revenue" 
                      fill="#27ae60" 
                      name="Revenue (₹)"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Revenue Distribution by Category Pie Chart */}
            {formatPieChartData().length > 0 && (
              <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold mb-4 flex items-center text-gray-900 dark:text-white">
                  <FaChartPie className="mr-2 text-purple-600 dark:text-purple-400" />
                  Revenue by Category
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={formatPieChartData()}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                      outerRadius={90}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {formatPieChartData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value) => `${value}`}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Category Stats Table */}
                <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                  <h3 className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">Category Breakdown:</h3>
                  <div className="space-y-2">
                    {revenueStats?.categoryRevenue?.map((cat, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <div className="flex items-center">
                          <span 
                            className="w-3 h-3 rounded-full mr-2" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          ></span>
                          <span className="font-medium text-gray-900 dark:text-gray-100">{cat._id || 'Uncategorized'}</span>
                        </div>
                        <span className="text-green-600 dark:text-green-400 font-bold">
                          ₹{cat.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sales Count Line Chart */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl mb-8 shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold mb-6 text-gray-800 dark:text-white uppercase tracking-wide">
              Number of Sales
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart 
                data={formatChartData()}
                margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
              >
                <CartesianGrid 
                  strokeDasharray="0" 
                  stroke="#d1d5db" 
                  horizontal={true}
                  vertical={false}
                />
                <XAxis 
                  dataKey="date" 
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#374151', strokeWidth: 2 }}
                  tickLine={false}
                  angle={0}
                  textAnchor="middle"
                  height={60}
                  interval={0}
                  label={{ 
                    value: 'DAYS', 
                    position: 'insideBottom', 
                    offset: -10,
                    style: { fill: '#374151', fontWeight: 'bold', fontSize: 14 }
                  }}
                />
                <YAxis 
                  tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: '#374151', strokeWidth: 2 }}
                  tickLine={false}
                  domain={[0, 'auto']}
                  label={{ 
                    value: 'NUMBER OF SALES', 
                    angle: -90, 
                    position: 'insideLeft',
                    offset: 10,
                    style: { fill: '#374151', fontWeight: 'bold', fontSize: 14 }
                  }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '2px solid #e74c3c',
                    borderRadius: '8px',
                    padding: '10px'
                  }}
                  labelStyle={{ fontWeight: 'bold', color: '#374151' }}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="line"
                  iconSize={20}
                />
                <Line 
                  type="linear" 
                  dataKey="sales" 
                  stroke="#e74c3c" 
                  strokeWidth={4}
                  name="Number of Sales"
                  dot={{ 
                    fill: '#e74c3c', 
                    r: 6, 
                    strokeWidth: 3, 
                    stroke: '#fff' 
                  }}
                  activeDot={{ 
                    r: 8, 
                    strokeWidth: 3,
                    fill: '#e74c3c'
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      {/* Recent Sales Table */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Recent Sales</h2>
        {sales && sales.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No sales recorded yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-300 dark:border-gray-600">
                  <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Product</th>
                  <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Buyer</th>
                  <th className="text-center py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Quantity</th>
                  <th className="text-center py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Price/Unit</th>
                  <th className="text-right py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {sales && sales.map((sale) => (
                  <tr key={sale._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100">
                      {new Date(sale.saleDate).toLocaleDateString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100 font-medium">{sale.productName}</td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-300">{sale.buyerName || "Direct sale"}</td>
                    <td className="text-center py-3 px-4 text-gray-900 dark:text-white font-semibold">
                      {sale.quantitySold} {sale.unit}
                    </td>
                    <td className="text-center py-3 px-4 text-gray-900 dark:text-white font-semibold">₹{sale.pricePerUnit}</td>
                    <td className="text-right py-3 px-4 text-green-600 dark:text-green-400 font-bold text-lg">
                      ₹{sale.totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenuePage;
