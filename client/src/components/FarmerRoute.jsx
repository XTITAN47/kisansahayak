import RequireAuth from "./RequireAuth";

const FarmerRoute = () => <RequireAuth roles={["farmer"]} />;

export default FarmerRoute;
