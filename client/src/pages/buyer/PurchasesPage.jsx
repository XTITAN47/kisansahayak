import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { FaShoppingBag, FaRupeeSign, FaStore } from "react-icons/fa";
import axiosInstance from "../../utils/axiosConfig";
import Loader from "../../components/Loader";

const formatINR = (value) =>
  `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const PurchasesPage = () => {
  const [data, setData] = useState({ purchases: [], totalSpent: 0, count: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance
      .get("/api/purchases/me")
      .then(({ data }) => setData(data))
      .catch(() => toast.error("Failed to load your purchases"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const { purchases, totalSpent, count } = data;
  const farmerCount = new Set(purchases.map((p) => p.farmer?._id)).size;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">My Purchases</h1>
          <p className="text-gray-600 dark:text-gray-300">Everything you have bought from farmers</p>
        </div>
        <Link
          to="/marketplace"
          className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg flex items-center gap-2"
        >
          <FaStore /> Continue shopping
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        {[
          { label: "Orders", value: count, icon: <FaShoppingBag /> },
          { label: "Total spent", value: formatINR(totalSpent), icon: <FaRupeeSign /> },
          { label: "Farmers supported", value: farmerCount, icon: <FaStore /> },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white dark:bg-gray-800 rounded-xl shadow p-5 border border-gray-100 dark:border-gray-700 flex items-center gap-4"
          >
            <div className="text-2xl text-green-500">{card.icon}</div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      {purchases.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-100 dark:border-gray-700">
          <p className="text-gray-600 dark:text-gray-300 mb-4">You haven't bought anything yet.</p>
          <Link to="/marketplace" className="text-green-600 dark:text-green-400 font-semibold hover:underline">
            Browse the marketplace
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow border border-gray-100 dark:border-gray-700 overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Date</th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Product</th>
                <th className="text-left py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Farmer</th>
                <th className="text-center py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Quantity</th>
                <th className="text-center py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Price/Unit</th>
                <th className="text-right py-3 px-4 text-gray-700 dark:text-gray-300 font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr
                  key={p._id}
                  className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <td className="py-3 px-4 text-gray-900 dark:text-gray-100">
                    {new Date(p.saleDate).toLocaleDateString("en-IN")}
                  </td>
                  <td className="py-3 px-4 text-gray-900 dark:text-gray-100 font-medium">
                    {p.productName}
                    <div className="text-xs text-gray-500 dark:text-gray-400">{p.categoryName}</div>
                  </td>
                  <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                    {p.farmer?.name || "—"}
                    {p.farmer?.address?.city && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">{p.farmer.address.city}</div>
                    )}
                  </td>
                  <td className="text-center py-3 px-4 text-gray-900 dark:text-white">
                    {p.quantitySold} {p.unit}
                  </td>
                  <td className="text-center py-3 px-4 text-gray-900 dark:text-white">
                    {formatINR(p.pricePerUnit)}
                  </td>
                  <td className="text-right py-3 px-4 text-green-600 dark:text-green-400 font-bold">
                    {formatINR(p.totalRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PurchasesPage;
