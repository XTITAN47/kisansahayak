import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaUsers, FaBoxOpen, FaShoppingBasket, FaSeedling, FaArrowRight, FaUserShield } from "react-icons/fa";
import { getAllUsers } from "../../redux/slices/userSlice";
import axiosInstance from "../../utils/axiosConfig";
import { getCategoryById } from "../../utils/farmingCategories";
import { formatDate, formatINR, formatQty } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import Avatar from "../../components/ui/Avatar";
import Reveal from "../../components/ui/Reveal";

const ROLE_BADGE = { farmer: "badge-green", buyer: "badge-blue", admin: "badge-orange" };

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { users = [], loading } = useSelector((state) => state.users);
  const [products, setProducts] = useState(null);

  useEffect(() => {
    dispatch(getAllUsers());
    axiosInstance
      .get("/api/products")
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => setProducts([]));
  }, [dispatch]);

  const counts = useMemo(
    () => ({
      farmers: users.filter((u) => u.role === "farmer").length,
      buyers: users.filter((u) => u.role === "buyer").length,
      admins: users.filter((u) => u.role === "admin").length,
    }),
    [users]
  );

  const newestUsers = useMemo(
    () => [...users].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [users]
  );
  const newestProducts = useMemo(
    () => [...(products || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [products]
  );

  const busy = (loading && users.length === 0) || products === null;
  const v = (n) => (busy ? "…" : n);

  return (
    <div className="page">
      <div className="mb-6 animate-fade-up">
        <h1 className="page-title">Admin dashboard</h1>
        <p className="page-subtitle">Platform overview.</p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard icon={<FaSeedling />} label="Farmers" value={v(counts.farmers)} to="/admin/users?role=farmer" />
        <StatCard icon={<FaShoppingBasket />} label="Buyers" value={v(counts.buyers)} tone="blue" to="/admin/users?role=buyer" delay={60} />
        <StatCard icon={<FaBoxOpen />} label="Products" value={v(products?.length ?? 0)} tone="orange" to="/marketplace" delay={120} />
        <StatCard icon={<FaUserShield />} label="Admins" value={v(counts.admins)} tone="purple" to="/admin/users?role=admin" delay={180} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="card p-4 sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="section-title">New users</h2>
            <Link to="/admin/users" className="link flex items-center gap-1 text-sm">
              Manage <FaArrowRight className="text-xs" />
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {busy
              ? [0, 1, 2].map((i) => <li key={i} className="skeleton my-2 h-12" />)
              : newestUsers.map((u) => (
                  <li key={u._id} className="flex items-center gap-3 py-3">
                    <Avatar user={u} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900 dark:text-white">{u.name}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                        {u.email} · {formatDate(u.createdAt)}
                      </p>
                    </div>
                    <span className={`badge capitalize ${ROLE_BADGE[u.role] || "badge-gray"}`}>{u.role}</span>
                  </li>
                ))}
          </ul>
        </Reveal>

        <Reveal delay={60} className="card p-4 sm:p-6">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="section-title">New products</h2>
            <Link to="/marketplace" className="link flex items-center gap-1 text-sm">
              Marketplace <FaArrowRight className="text-xs" />
            </Link>
          </div>
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {busy
              ? [0, 1, 2].map((i) => <li key={i} className="skeleton my-2 h-12" />)
              : newestProducts.map((p) => (
                  <li key={p._id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xl dark:bg-gray-800">
                      {getCategoryById(p.category)?.icon || "🌱"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-gray-900 dark:text-white">{p.name}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">by {p.farmer?.name || "—"}</p>
                    </div>
                    <div className="text-right text-sm">
                      <p className="font-semibold text-gray-900 dark:text-white">{formatINR(p.price)}</p>
                      <p className="text-xs text-gray-500">
                        {formatQty(p.quantityAvailable)} {p.unit}
                      </p>
                    </div>
                  </li>
                ))}
          </ul>
        </Reveal>
      </div>

      <p className="mt-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <FaUsers /> {v(users.length)} accounts in total
      </p>
    </div>
  );
};

export default DashboardPage;
