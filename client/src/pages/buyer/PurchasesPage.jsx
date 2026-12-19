import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaShoppingBag, FaRupeeSign, FaStore, FaTractor, FaMapMarkerAlt } from "react-icons/fa";
import axiosInstance from "../../utils/axiosConfig";
import { formatDate, formatINR, formatINRCompact, formatQty } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";

const PurchasesPage = () => {
  const [data, setData] = useState({ purchases: [], totalSpent: 0, count: 0 });
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/purchases/me")
      .then(({ data }) => setData(data))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const { purchases = [], totalSpent = 0, count = 0 } = data;
  const farmerCount = new Set(purchases.map((p) => p.farmer?._id).filter(Boolean)).size;

  return (
    <div className="page">
      <div className="mb-6 flex items-end justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="page-title">My purchases</h1>
          <p className="page-subtitle">Everything you’ve bought from farmers.</p>
        </div>
        <Link to="/marketplace" className="btn btn-primary shrink-0">
          <FaStore /> <span className="hidden xs:inline">Shop more</span>
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard icon={<FaShoppingBag />} label="Orders" value={loading ? "…" : count} tone="blue" />
        <StatCard icon={<FaRupeeSign />} label="Total spent" value={loading ? "…" : formatINRCompact(totalSpent)} hint={formatINR(totalSpent)} delay={60} />
        <div className="col-span-2 lg:col-span-1">
          <StatCard icon={<FaTractor />} label="Farmers supported" value={loading ? "…" : farmerCount} tone="orange" delay={120} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-20" />
          ))}
        </div>
      ) : failed ? (
        <EmptyState icon="📡" title="Couldn't load your purchases" description="Check your connection and refresh the page." />
      ) : purchases.length === 0 ? (
        <EmptyState
          icon="🛒"
          title="No purchases yet"
          description="Fresh produce from local farmers is waiting for you."
          action={
            <Link to="/marketplace" className="btn btn-primary">
              <FaStore /> Browse marketplace
            </Link>
          }
        />
      ) : (
        <>
          {/* Phones: cards */}
          <ul className="space-y-3 md:hidden">
            {purchases.map((p, i) => (
              <li key={p._id} className="card p-4 animate-fade-up" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-900 dark:text-white">{p.productName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(p.saleDate)}</p>
                  </div>
                  <p className="shrink-0 text-lg font-bold text-green-600 dark:text-green-400">{formatINR(p.totalRevenue)}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
                  <span>
                    {formatQty(p.quantitySold)} {p.unit} × {formatINR(p.pricePerUnit)}
                  </span>
                  <span className="flex items-center gap-1">
                    <FaTractor className="text-gray-400" /> {p.farmer?.name || "Farmer"}
                  </span>
                  {p.farmer?.address?.city && (
                    <span className="flex items-center gap-1">
                      <FaMapMarkerAlt className="text-green-500" /> {p.farmer.address.city}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          {/* Tablet & desktop: table */}
          <div className="card hidden overflow-hidden md:block">
            <table className="w-full text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Farmer</th>
                  <th className="px-5 py-3 text-right">Quantity</th>
                  <th className="px-5 py-3 text-right">Price / unit</th>
                  <th className="px-5 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {purchases.map((p) => (
                  <tr key={p._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="whitespace-nowrap px-5 py-3 text-gray-600 dark:text-gray-300">{formatDate(p.saleDate)}</td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900 dark:text-white">{p.productName}</p>
                      {p.categoryName && <p className="text-xs text-gray-500 dark:text-gray-400">{p.categoryName}</p>}
                    </td>
                    <td className="px-5 py-3 text-gray-600 dark:text-gray-300">
                      {p.farmer?.name || "—"}
                      {p.farmer?.address?.city && <p className="text-xs text-gray-500">{p.farmer.address.city}</p>}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-gray-900 dark:text-white">
                      {formatQty(p.quantitySold)} {p.unit}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right text-gray-600 dark:text-gray-300">{formatINR(p.pricePerUnit)}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-green-600 dark:text-green-400">
                      {formatINR(p.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default PurchasesPage;
