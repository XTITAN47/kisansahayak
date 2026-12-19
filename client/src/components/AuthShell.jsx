import { Link } from "react-router-dom";
import { FaCheckCircle, FaLeaf } from "react-icons/fa";

const POINTS = [
  "Sell produce directly to buyers, no middlemen",
  "Voice AI assistant in 13 Indian languages",
  "Track stock, sales and revenue in one place",
];

/**
 * Two-column frame for the sign-in / sign-up pages.
 * The brand panel is only shown on large screens so phones get the form first.
 */
const AuthShell = ({ title, subtitle, children, footer }) => (
  <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-6xl items-stretch px-4 py-6 sm:px-6 sm:py-10 lg:grid-cols-2 lg:gap-10 lg:px-8">
    <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 via-green-700 to-green-900 p-10 text-white shadow-lift lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-harvest-400/20 blur-2xl" />
      <Link to="/" className="relative flex items-center gap-2 text-lg font-bold">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
          <FaLeaf />
        </span>
        Krishi Sahayak
      </Link>
      <div className="relative">
        <h2 className="text-3xl font-bold leading-tight text-balance">Grow smarter. Sell directly. Earn more.</h2>
        <ul className="mt-8 space-y-4">
          {POINTS.map((point, i) => (
            <li
              key={point}
              className="flex items-start gap-3 text-green-50 animate-fade-up"
              style={{ animationDelay: `${150 + i * 100}ms` }}
            >
              <FaCheckCircle className="mt-1 shrink-0 text-harvest-300" />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <p className="relative text-sm text-green-200">Made for Indian farmers</p>
    </aside>

    <section className="flex items-center justify-center">
      <div className="w-full max-w-md animate-fade-up">
        <div className="mb-6 text-center lg:text-left">
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>}
        </div>
        <div className="card p-5 sm:p-7">{children}</div>
        {footer && <div className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">{footer}</div>}
      </div>
    </section>
  </div>
);

/** Text input with a leading icon and optional trailing element */
export const IconInput = ({ icon, trailing, error, className = "", ...props }) => (
  <div className="relative">
    {icon && (
      <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-gray-400">
        {icon}
      </span>
    )}
    <input
      className={`input ${icon ? "pl-11" : ""} ${trailing ? "pr-12" : ""} ${error ? "input-error" : ""} ${className}`}
      aria-invalid={Boolean(error) || undefined}
      {...props}
    />
    {trailing && <span className="absolute inset-y-0 right-0 flex items-center pr-1">{trailing}</span>}
  </div>
);

export const FormError = ({ message }) =>
  message ? (
    <div
      role="alert"
      className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 animate-fade-in dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
    >
      {message}
    </div>
  ) : null;

export default AuthShell;
