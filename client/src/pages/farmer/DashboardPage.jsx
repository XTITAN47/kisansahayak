import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getFarmerProducts } from "../../redux/slices/productSlice";
import { getMyFarmerProfile } from "../../redux/slices/farmerSlice";
import { getRevenueStats } from "../../redux/slices/saleSlice";
import Loader from "../../components/Loader";
import {
  FaBox,
  FaPlus,
  FaRobot,
  FaChartLine,
} from "react-icons/fa";
import { getCategoryName } from "../../utils/farmingCategories";

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { farmerProducts, loading: productsLoading } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);
  const { loading: profileLoading } = useSelector((state) => state.farmers);
  const { revenueStats } = useSelector((state) => state.sales);

  useEffect(() => {
    dispatch(getFarmerProducts());
    dispatch(getMyFarmerProfile());
    dispatch(getRevenueStats('month'));
  }, [dispatch]);

  if (productsLoading || profileLoading) {
    return <Loader />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Farmer Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">Welcome back, {user?.name}!</p>
        </div>
        <Link
          to="/farmer/products/add"
          className="mt-4 md:mt-0 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
        >
          <FaPlus />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Products</h3>
            <FaBox className="text-green-500 dark:text-green-400 text-2xl" />
          </div>
          <p className="text-4xl font-bold text-gray-900 dark:text-white">{farmerProducts.length}</p>
          <Link
            to="/farmer/products"
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 text-sm mt-2 inline-block font-medium"
          >
            Manage Products →
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Revenue (This Month)</h3>
            <FaChartLine className="text-blue-500 dark:text-blue-400 text-2xl" />
          </div>
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">
            ₹{revenueStats?.overallStats?.totalRevenue?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) || '0'}
          </p>
          <Link
            to="/farmer/revenue"
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 text-sm mt-2 inline-block font-medium"
          >
            View Dashboard →
          </Link>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI Assistant</h3>
            <FaRobot className="text-purple-500 dark:text-purple-400 text-2xl" />
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-sm mt-2">Get farming advice and support</p>
          <Link
            to="/farmer/ai-assistant"
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 text-sm mt-2 inline-block font-medium"
          >
            Ask AI →
          </Link>
        </div>
      </div>

      {/* Product Stats */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Product Statistics</h2>
          <Link
            to="/farmer/products"
            className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium"
          >
            Manage Inventory →
          </Link>
        </div>

        {farmerProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 text-gray-700 dark:text-gray-300 font-semibold">Product</th>
                  <th className="text-center py-3 text-gray-700 dark:text-gray-300 font-semibold">Category</th>
                  <th className="text-center py-3 text-gray-700 dark:text-gray-300 font-semibold">Price</th>
                  <th className="text-center py-3 text-gray-700 dark:text-gray-300 font-semibold">Stock</th>
                  <th className="text-right py-3 text-gray-700 dark:text-gray-300 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {farmerProducts.slice(0, 5).map((product) => (
                  <tr key={product._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-3">
                      <Link
                        to={`/farmer/products/edit/${product._id}`}
                        className="text-green-600 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 font-medium"
                      >
                        {product.name}
                      </Link>
                    </td>
                    <td className="text-center py-3 text-gray-700 dark:text-gray-300">
                      {getCategoryName(product.category?._id || product.category) || "-"}
                    </td>
                    <td className="text-center py-3 text-gray-900 dark:text-white font-semibold">
                      ₨{product.price.toFixed(2)}
                    </td>
                    <td className="text-center py-3 text-gray-900 dark:text-white font-semibold">{product.quantityAvailable}</td>
                    <td className="text-right py-3">
                      <Link
                        to={`/farmer/products/edit/${product._id}`}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium mr-3"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400 mb-4">No products yet</p>
            <Link
              to="/farmer/products/add"
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg font-medium inline-block mt-4 transition-colors"
            >
              Add Your First Product
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
