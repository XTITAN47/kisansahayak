import RequireAuth from "./RequireAuth";

// Any signed-in farmer or buyer (admins have their own dashboard)
const PrivateRoute = () => <RequireAuth roles={["farmer", "buyer"]} />;

export default PrivateRoute;
