import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FaRupeeSign, FaReceipt, FaBalanceScale, FaWrench } from "react-icons/fa";
import { getRevenueStats, getSales } from "../../redux/slices/saleSlice";
import axiosInstance from "../../utils/axiosConfig";
import { formatDate, formatINR, formatINRCompact, formatQty } from "../../utils/format";
import { useTheme } from "../../contexts/ThemeContext";
import StatCard from "../../components/ui/StatCard";
import EmptyState from "../../components/ui/EmptyState";
import Reveal from "../../components/ui/Reveal";

const PERIODS = [
  { id: "week", label: "7 days" },
  { id: "month", label: "30 days" },
  { id: "year", label: "12 months" },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Chart tokens, selected per theme (not an automatic flip)
const CHART = {
  light: { series: "#3a5a31", fill: "#5fb06a", grid: "#eef0ee", axis: "#6b7280", cursor: "#9ca3af" },
  dark: { series: "#8ecd95", fill: "#5fb06a", grid: "#1f2937", axis: "#9ca3af", cursor: "#6b7280" },
};

const ChartTooltip = ({ active, payload, label, money }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-900">
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="font-semibold text-gray-900 dark:text-white">
        {money ? formatINR(payload[0].value) : `${payload[0].value} ${payload[0].value === 1 ? "sale" : "sales"}`}
      </p>
    </div>
  );
};

/** Ranked horizontal bars with direct labels; doubles as the data table */
const RankedBars = ({ rows, empty }) => {
  const max = Math.max(...rows.map((r) => r.value), 1);
  if (!rows.length) return <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row, i) => (
        <li key={row.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate text-gray-700 dark:text-gray-300">{row.label}</span>
            <span className="shrink-0 font-semibold text-gray-900 dark:text-white">{formatINR(row.value)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
            <div
              className="h-full origin-left rounded-full bg-green-500 animate-grow-x dark:bg-green-400"
              style={{ width: `${(row.value / max) * 100}%`, animationDelay: `${i * 60}ms` }}
            />
          </div>
          {row.hint && <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{row.hint}</p>}
        </li>
      ))}
    </ul>
  );
};

const RevenuePage = () => {
  const dispatch = useDispatch();
  const { theme } = useTheme();
  const c = CHART[theme === "dark" ? "dark" : "light"];
  const { revenueStats, sales = [], loading, error } = useSelector((state) => state.sales);
  const [period, setPeriod] = useState("month");
  const [fixing, setFixing] = useState(false);

  useEffect(() => {
    dispatch(getRevenueStats(period));
    dispatch(getSales({ limit: 20 }));
  }, [dispatch, period]);

  const series = useMemo(
    () =>
      (revenueStats?.dailyData || []).map((item) => ({
        date:
          revenueStats.groupingType === "monthly" || !item._id.day
            ? `${MONTHS[item._id.month - 1]} ${String(item._id.year).slice(2)}`
            : `${item._id.day} ${MONTHS[item._id.month - 1]}`,
        revenue: item.totalRevenue,
        sales: item.salesCount,
      })),
    [revenueStats]
  );

  const topProducts = useMemo(
    () =>
      (revenueStats?.topProducts || []).map((p) => ({
        label: p._id,
        value: p.totalRevenue,
        hint: `${formatQty(p.totalQuantity)} sold · ${p.salesCount} ${p.salesCount === 1 ? "sale" : "sales"}`,
      })),
    [revenueStats]
  );

  const categories = useMemo(() => {
    const rows = (revenueStats?.categoryRevenue || []).filter((x) => x._id && x._id !== "null");
    const total = rows.reduce((s, r) => s + r.totalRevenue, 0) || 1;
    return rows
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .map((r) => ({ label: r._id, value: r.totalRevenue, hint: `${((r.totalRevenue / total) * 100).toFixed(1)}% of revenue` }));
  }, [revenueStats]);

  const onlyOther = categories.length === 1 && categories[0].label === "Other";

  const fixCategories = async () => {
    setFixing(true);
    try {
      const { data } = await axiosInstance.post("/api/sales/update-categories");
      toast.success(`Updated ${data.updatedCount} sales with their category`);
      dispatch(getRevenueStats(period));
    } catch {
      toast.error("Couldn't update categories. Please try again.");
    } finally {
      setFixing(false);
    }
  };

  const overall = revenueStats?.overallStats || { totalRevenue: 0, totalSales: 0, avgSaleValue: 0 };
  const firstLoad = loading && !revenueStats;
  const axisProps = { tick: { fill: c.axis, fontSize: 12 }, axisLine: false, tickLine: false };

  return (
    <div className="page">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-up">
          <h1 className="page-title">Revenue</h1>
          <p className="page-subtitle">Sales and earnings across your products.</p>
        </div>
        <div className="inline-flex self-start rounded-xl bg-gray-100 p-1 dark:bg-gray-800 sm:self-auto" role="tablist" aria-label="Period">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={period === p.id}
              onClick={() => setPeriod(p.id)}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-all ${
                period === p.id
                  ? "bg-white text-gray-900 shadow-sm dark:bg-gray-950 dark:text-white"
                  : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <StatCard icon={<FaRupeeSign />} label="Revenue" value={firstLoad ? "…" : formatINRCompact(overall.totalRevenue)} hint={formatINR(overall.totalRevenue)} />
        <StatCard icon={<FaReceipt />} label="Sales" value={firstLoad ? "…" : overall.totalSales} tone="blue" delay={60} />
        <div className="col-span-2 lg:col-span-1">
          <StatCard icon={<FaBalanceScale />} label="Average sale" value={firstLoad ? "…" : formatINR(overall.avgSaleValue)} tone="orange" delay={120} />
        </div>
      </div>

      {firstLoad ? (
        <div className="skeleton h-80" />
      ) : series.length === 0 ? (
        <EmptyState
          icon="📈"
          title="No sales in this period"
          description="Record a sale from My products, or wait for buyers to order from the marketplace."
        />
      ) : (
        <>
          <Reveal className="card mb-6 p-4 sm:p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="section-title">Revenue over time</h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">{formatINR(overall.totalRevenue)}</span>
            </div>
            <div className="h-64 sm:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={c.fill} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={c.fill} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={c.grid} vertical={false} />
                  <XAxis dataKey="date" {...axisProps} minTickGap={24} />
                  <YAxis {...axisProps} width={56} tickFormatter={formatINRCompact} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip money />} cursor={{ stroke: c.cursor, strokeDasharray: "4 4" }} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke={c.series}
                    strokeWidth={2}
                    fill="url(#revFill)"
                    dot={series.length <= 12 ? { r: 4, fill: c.series, strokeWidth: 2, stroke: theme === "dark" ? "#111827" : "#fff" } : false}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Reveal>

          <div className="mb-6 grid gap-6 lg:grid-cols-3">
            <Reveal className="card p-4 sm:p-6 lg:col-span-1">
              <h2 className="section-title mb-4">Sales count</h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={series} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke={c.grid} vertical={false} />
                    <XAxis dataKey="date" {...axisProps} minTickGap={16} />
                    <YAxis {...axisProps} allowDecimals={false} width={40} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: c.grid }} />
                    <Bar dataKey="sales" fill={c.series} radius={[4, 4, 0, 0]} maxBarSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Reveal>

            <Reveal delay={60} className="card p-4 sm:p-6">
              <h2 className="section-title mb-4">Top products</h2>
              <RankedBars rows={topProducts} empty="No product sales yet" />
            </Reveal>

            <Reveal delay={120} className="card p-4 sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="section-title">By category</h2>
                {onlyOther && (
                  <button onClick={fixCategories} disabled={fixing} className="btn btn-ghost btn-sm">
                    <FaWrench /> {fixing ? "Fixing…" : "Fix categories"}
                  </button>
                )}
              </div>
              <RankedBars rows={categories} empty="No category data yet" />
            </Reveal>
          </div>
        </>
      )}

      {/* Recent sales */}
      <Reveal className="card overflow-hidden">
        <h2 className="section-title p-4 sm:px-6 sm:pt-6">Recent sales</h2>
        {sales.length === 0 ? (
          <p className="px-6 pb-8 text-center text-sm text-gray-500 dark:text-gray-400">No sales recorded yet.</p>
        ) : (
          <>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800 md:hidden">
              {sales.map((sale) => (
                <li key={sale._id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900 dark:text-white">{sale.productName}</p>
                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                      {formatQty(sale.quantitySold)} {sale.unit} · {sale.buyerName || "Direct sale"} · {formatDate(sale.saleDate)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-green-600 dark:text-green-400">{formatINR(sale.totalRevenue)}</span>
                </li>
              ))}
            </ul>
            <div className="hidden md:block">
              <table className="w-full text-sm">
                <thead className="table-head">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Product</th>
                    <th className="px-6 py-3">Buyer</th>
                    <th className="px-6 py-3 text-right">Quantity</th>
                    <th className="px-6 py-3 text-right">Price / unit</th>
                    <th className="px-6 py-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {sales.map((sale) => (
                    <tr key={sale._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="whitespace-nowrap px-6 py-3 text-gray-600 dark:text-gray-300">{formatDate(sale.saleDate)}</td>
                      <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{sale.productName}</td>
                      <td className="px-6 py-3 text-gray-600 dark:text-gray-300">{sale.buyerName || "Direct sale"}</td>
                      <td className="whitespace-nowrap px-6 py-3 text-right text-gray-900 dark:text-white">
                        {formatQty(sale.quantitySold)} {sale.unit}
                      </td>
                      <td className="whitespace-nowrap px-6 py-3 text-right text-gray-600 dark:text-gray-300">{formatINR(sale.pricePerUnit)}</td>
                      <td className="whitespace-nowrap px-6 py-3 text-right font-semibold text-green-600 dark:text-green-400">
                        {formatINR(sale.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Reveal>
    </div>
  );
};

export default RevenuePage;
