import RequireAuth from "./RequireAuth";

const AdminRoute = () => <RequireAuth roles={["admin"]} />;

export default AdminRoute;
