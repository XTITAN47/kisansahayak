import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBoxOpen,
  FaPlus,
  FaRobot,
  FaChartLine,
  FaRupeeSign,
  FaReceipt,
  FaExclamationTriangle,
  FaArrowRight,
  FaCashRegister,
} from "react-icons/fa";
import { getFarmerProducts } from "../../redux/slices/productSlice";
import { getRevenueStats } from "../../redux/slices/saleSlice";
import { getCategoryById } from "../../utils/farmingCategories";
import { formatINR, formatINRCompact, formatQty } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";
import Reveal from "../../components/ui/Reveal";

const LOW_STOCK = 5;

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const QUICK_ACTIONS = [
  { to: "/farmer/products/add", icon: FaPlus, label: "Add product", tone: "from-green-500 to-green-600" },
  { to: "/farmer/products", icon: FaCashRegister, label: "Record sale", tone: "from-harvest-400 to-harvest-500" },
  { to: "/farmer/ai-assistant", icon: FaRobot, label: "Ask AI", tone: "from-purple-500 to-purple-600" },
  { to: "/farmer/revenue", icon: FaChartLine, label: "Revenue", tone: "from-blue-500 to-blue-600" },
];

const ProductRow = ({ product }) => {
  const cat = getCategoryById(product.category?._id || product.category);
  const low = product.quantityAvailable <= LOW_STOCK;
  return (
    <Link
      to={`/farmer/products/edit/${product._id}`}
      className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 sm:px-3"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-2xl dark:bg-gray-800">
        {cat?.icon || "🌱"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-gray-900 dark:text-white">{product.name}</p>
        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
          {formatINR(product.price)} / {product.unit}
        </p>
      </div>
      <span className={`badge ${product.quantityAvailable === 0 ? "badge-red" : low ? "badge-orange" : "badge-gray"}`}>
        {product.quantityAvailable === 0 ? "Sold out" : `${formatQty(product.quantityAvailable)} ${product.unit}`}
      </span>
    </Link>
  );
};

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { farmerProducts = [], loading } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { revenueStats } = useSelector((state) => state.sales);

  useEffect(() => {
    dispatch(getFarmerProducts());
    dispatch(getRevenueStats("month"));
  }, [dispatch]);

  const lowStock = useMemo(
    () =>
      farmerProducts
        .filter((p) => p.quantityAvailable <= LOW_STOCK)
        .sort((a, b) => a.quantityAvailable - b.quantityAvailable),
    [farmerProducts]
  );

  const recent = useMemo(
    () => [...farmerProducts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [farmerProducts]
  );

  const stockValue = farmerProducts.reduce((sum, p) => sum + p.price * p.quantityAvailable, 0);
  const overall = revenueStats?.overallStats || {};
  const firstLoad = loading && farmerProducts.length === 0;

  return (
    <div className="page">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-up">
          <p className="text-sm font-medium text-green-600 dark:text-green-400">{greeting()} 👋</p>
          <h1 className="page-title">{user?.name?.split(" ")[0] || "Farmer"}’s dashboard</h1>
          <p className="page-subtitle">Here’s how your farm business is doing this month.</p>
        </div>
        <Link to="/farmer/products/add" className="btn btn-primary hidden sm:inline-flex">
          <FaPlus /> Add product
        </Link>
      </div>

      {/* Quick actions */}
      <div className="mb-6 grid grid-cols-4 gap-2 sm:gap-4">
        {QUICK_ACTIONS.map(({ to, icon: Icon, label, tone }, i) => (
          <Link
            key={label}
            to={to}
            className="card card-hover group flex flex-col items-center gap-2 p-3 text-center animate-fade-up sm:flex-row sm:p-4 sm:text-left"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${tone}`}
            >
              <Icon />
            </span>
            <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 sm:text-sm">{label}</span>
          </Link>
        ))}
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={<FaRupeeSign />}
          label="Revenue · month"
          value={formatINRCompact(overall.totalRevenue)}
          to="/farmer/revenue"
          delay={0}
        />
        <StatCard icon={<FaReceipt />} label="Sales · month" value={overall.totalSales || 0} tone="blue" to="/farmer/revenue" delay={60} />
        <StatCard
          icon={<FaBoxOpen />}
          label="Products"
          value={firstLoad ? "…" : farmerProducts.length}
          tone="purple"
          to="/farmer/products"
          delay={120}
        />
        <StatCard icon={<FaChartLine />} label="Stock value" value={formatINRCompact(stockValue)} tone="orange" delay={180} />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Inventory */}
        <Reveal className="card p-4 sm:p-6 lg:col-span-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="section-title">Latest products</h2>
            <Link to="/farmer/products" className="link flex items-center gap-1 text-sm">
              Manage <FaArrowRight className="text-xs" />
            </Link>
          </div>
          {firstLoad ? (
            <div className="space-y-3 py-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-14" />
              ))}
            </div>
          ) : recent.length ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recent.map((p) => (
                <ProductRow key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="border-0 shadow-none"
              icon="🧺"
              title="No products yet"
              description="Add your first product so buyers can find it in the marketplace."
              action={
                <Link to="/farmer/products/add" className="btn btn-primary">
                  <FaPlus /> Add product
                </Link>
              }
            />
          )}
        </Reveal>

        {/* Low stock */}
        <Reveal delay={80} className="card p-4 sm:p-6 lg:col-span-2">
          <h2 className="section-title mb-2 flex items-center gap-2">
            <FaExclamationTriangle className="text-harvest-500" /> Low stock
          </h2>
          {lowStock.length ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {lowStock.slice(0, 5).map((p) => (
                <ProductRow key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              <span className="text-4xl animate-float">✅</span>
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">All products are well stocked.</p>
            </div>
          )}
        </Reveal>
      </div>

      {/* Mobile add button sits above the bottom nav */}
      <Link
        to="/farmer/products/add"
        className="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-600 text-xl text-white shadow-lift animate-scale-in sm:hidden"
        aria-label="Add product"
      >
        <FaPlus />
      </Link>
    </div>
  );
};

export default DashboardPage;
