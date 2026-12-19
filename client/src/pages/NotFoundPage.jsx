import { Link, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaHome, FaStore } from "react-icons/fa";

const NotFoundPage = () => {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="relative mb-6">
        <span className="absolute inset-0 -z-10 animate-pulse rounded-full bg-green-200/60 blur-2xl dark:bg-green-800/30" />
        <span className="block text-7xl animate-float sm:text-8xl" aria-hidden="true">
          🌾
        </span>
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-green-600 dark:text-green-400 animate-fade-up">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold text-gray-900 animate-fade-up dark:text-white sm:text-4xl" style={{ animationDelay: "60ms" }}>
        This field is empty
      </h1>
      <p className="mt-3 max-w-md text-gray-600 animate-fade-up dark:text-gray-400" style={{ animationDelay: "120ms" }}>
        The page you’re looking for was moved, removed, or never planted.
      </p>
      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 animate-fade-up xs:max-w-none xs:flex-row xs:justify-center" style={{ animationDelay: "180ms" }}>
        <button onClick={() => navigate(-1)} className="btn btn-secondary">
          <FaArrowLeft /> Go back
        </button>
        <Link to="/" className="btn btn-primary">
          <FaHome /> Home
        </Link>
        <Link to="/marketplace" className="btn btn-ghost">
          <FaStore /> Marketplace
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
