import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { PageLoader } from "./Loader";
import { homeFor } from "./navigation";

/**
 * Guards a group of routes. Waits for the stored session to be checked,
 * sends signed-out visitors to /login (remembering where they were going)
 * and sends signed-in users with the wrong role to their own home page.
 */
const RequireAuth = ({ roles }) => {
  const { isAuthenticated, initialized, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) return <PageLoader label="Checking your session…" />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to={homeFor(user)} replace />;
  }

  return <Outlet />;
};

export default RequireAuth;
