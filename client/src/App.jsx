import { lazy, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loadUser } from "./redux/slices/authSlice";
import { useLanguageSync } from "./hooks/useLanguageSync";
import Layout from "./components/Layout";
import PrivateRoute from "./components/PrivateRoute";
import AdminRoute from "./components/AdminRoute";
import FarmerRoute from "./components/FarmerRoute";
import BuyerRoute from "./components/BuyerRoute";
import ScrollToTop from "./components/ScrollToTop";
import LanguageSelectionPopup from "./components/LanguageSelectionPopup";

// Pages are loaded on demand so the first visit downloads far less JavaScript
const HomePage = lazy(() => import("./pages/HomePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const CompleteSignupPage = lazy(() => import("./pages/CompleteSignupPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

const BuyerPurchasesPage = lazy(() => import("./pages/buyer/PurchasesPage"));

const FarmerDashboardPage = lazy(() => import("./pages/farmer/DashboardPage"));
const FarmerProductsPage = lazy(() => import("./pages/farmer/ProductsPage"));
const FarmerAddProductPage = lazy(() => import("./pages/farmer/AddProductPage"));
const FarmerEditProductPage = lazy(() => import("./pages/farmer/EditProductPage"));
const FarmerAiAssistantPage = lazy(() => import("./pages/farmer/AiAssistantPageNew"));
const FarmerRevenuePage = lazy(() => import("./pages/farmer/RevenuePage"));

const AdminDashboardPage = lazy(() => import("./pages/admin/DashboardPage"));
const AdminUsersPage = lazy(() => import("./pages/admin/UsersPage"));

function App() {
  const dispatch = useDispatch();

  // Sync user's preferred language with i18n
  useLanguageSync();

  // Restore the session (if any) once on start-up
  useEffect(() => {
    if (localStorage.getItem("token")) {
      dispatch(loadUser());
    }
  }, [dispatch]);

  return (
    <>
      <ScrollToTop />
      <LanguageSelectionPopup />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="complete-signup" element={<CompleteSignupPage />} />
          <Route path="marketplace" element={<MarketplacePage />} />

          {/* Any signed-in farmer or buyer */}
          <Route element={<PrivateRoute />}>
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Buyer */}
          <Route element={<BuyerRoute />}>
            <Route path="buyer/purchases" element={<BuyerPurchasesPage />} />
          </Route>

          {/* Farmer */}
          <Route element={<FarmerRoute />}>
            <Route path="farmer/dashboard" element={<FarmerDashboardPage />} />
            <Route path="farmer/products" element={<FarmerProductsPage />} />
            <Route path="farmer/products/add" element={<FarmerAddProductPage />} />
            <Route path="farmer/products/edit/:id" element={<FarmerEditProductPage />} />
            <Route path="farmer/profile" element={<Navigate to="/profile" replace />} />
            <Route path="farmer/ai-assistant" element={<FarmerAiAssistantPage />} />
            <Route path="farmer/revenue" element={<FarmerRevenuePage />} />
          </Route>

          {/* Admin */}
          <Route element={<AdminRoute />}>
            <Route path="admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="admin/users" element={<AdminUsersPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
