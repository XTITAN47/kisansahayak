import { Navigate, Outlet } from "react-router-dom"
import { useSelector } from "react-redux"
import Loader from "./Loader"

const BuyerRoute = () => {
  const { isAuthenticated, loading, user } = useSelector((state) => state.auth)

  if (loading) {
    return <Loader />
  }

  return isAuthenticated && user?.role === "buyer" ? <Outlet /> : <Navigate to="/login" />
}

export default BuyerRoute
