import {
  FaHome,
  FaStore,
  FaInfoCircle,
  FaThLarge,
  FaBoxOpen,
  FaChartLine,
  FaRobot,
  FaUserCircle,
  FaShoppingBag,
  FaUsers,
} from "react-icons/fa";

// Navigation per role. `labelKey` is an i18n key; `label` is the English fallback.
// `mobile: true` items appear in the phone bottom bar (max 5).
export const NAV = {
  guest: [
    { to: "/", labelKey: "navbar.home", label: "Home", icon: FaHome, end: true },
    { to: "/marketplace", labelKey: "navbar.marketplace", label: "Marketplace", icon: FaStore },
    { to: "/about", labelKey: "navbar.about", label: "About", icon: FaInfoCircle },
  ],
  farmer: [
    { to: "/farmer/dashboard", labelKey: "navbar.dashboard", label: "Dashboard", icon: FaThLarge, mobile: true },
    { to: "/farmer/products", labelKey: "navbar.products", label: "Products", icon: FaBoxOpen, mobile: true },
    { to: "/farmer/revenue", labelKey: "navbar.revenue", label: "Revenue", icon: FaChartLine, mobile: true },
    { to: "/farmer/ai-assistant", labelKey: "navbar.aiAssistant", label: "AI Assistant", icon: FaRobot, mobile: true },
    { to: "/marketplace", labelKey: "navbar.marketplace", label: "Marketplace", icon: FaStore },
    { to: "/profile", labelKey: "navbar.profile", label: "Profile", icon: FaUserCircle, mobile: true, menuOnly: true },
  ],
  buyer: [
    { to: "/", labelKey: "navbar.home", label: "Home", icon: FaHome, end: true, mobile: true },
    { to: "/marketplace", labelKey: "navbar.marketplace", label: "Marketplace", icon: FaStore, mobile: true },
    { to: "/buyer/purchases", labelKey: "navbar.myPurchases", label: "My Purchases", icon: FaShoppingBag, mobile: true },
    { to: "/profile", labelKey: "navbar.profile", label: "Profile", icon: FaUserCircle, mobile: true, menuOnly: true },
  ],
  admin: [
    { to: "/admin/dashboard", labelKey: "navbar.dashboard", label: "Dashboard", icon: FaThLarge, mobile: true },
    { to: "/admin/users", labelKey: "navbar.users", label: "Users", icon: FaUsers, mobile: true },
    { to: "/marketplace", labelKey: "navbar.marketplace", label: "Marketplace", icon: FaStore, mobile: true },
  ],
};

export const navFor = (user) => NAV[user?.role] || NAV.guest;

// Where each role lands after signing in
export const homeFor = (user) =>
  ({ farmer: "/farmer/dashboard", buyer: "/marketplace", admin: "/admin/dashboard" })[user?.role] || "/";
