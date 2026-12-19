import { Link } from "react-router-dom";

const TONES = {
  green: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  orange: "bg-harvest-100 text-harvest-600 dark:bg-harvest-700/30 dark:text-harvest-200",
  blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  purple: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

/** Compact KPI tile; becomes a link when `to` is set. */
const StatCard = ({ icon, label, value, hint, tone = "green", to, delay = 0 }) => {
  const body = (
    <>
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg ${TONES[tone]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="truncate text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">{value}</p>
        {hint && <p className="truncate text-xs text-gray-500 dark:text-gray-400">{hint}</p>}
      </div>
    </>
  );

  const className =
    "card flex items-center gap-3 p-4 animate-fade-up sm:gap-4 sm:p-5" + (to ? " card-hover" : "");
  const style = { animationDelay: `${delay}ms` };

  return to ? (
    <Link to={to} className={className} style={style}>
      {body}
    </Link>
  ) : (
    <div className={className} style={style}>
      {body}
    </div>
  );
};

export default StatCard;
