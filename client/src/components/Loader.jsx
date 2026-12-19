import { FaLeaf } from "react-icons/fa";

/** Inline spinner */
export const Spinner = ({ className = "" }) => <span className={`loader inline-block ${className}`} role="status" aria-label="Loading" />;

/** Section-sized loading state used while a page or its data loads */
export const PageLoader = ({ label = "Loading…" }) => (
  <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 animate-fade-in" role="status">
    <div className="relative flex h-16 w-16 items-center justify-center">
      <span className="absolute inset-0 animate-ping rounded-full bg-green-400/30" />
      <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-green-400 to-green-600 text-xl text-white shadow-lg">
        <FaLeaf className="animate-pulse" />
      </span>
    </div>
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
  </div>
);

const Loader = () => <PageLoader />;

export default Loader;
