import RequireAuth from "./RequireAuth";

const BuyerRoute = () => <RequireAuth roles={["buyer"]} />;

export default BuyerRoute;
