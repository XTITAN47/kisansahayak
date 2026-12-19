import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { FaLeaf, FaBars, FaTimes, FaSignOutAlt, FaChevronDown, FaUserCircle } from "react-icons/fa";
import { logout } from "../redux/slices/authSlice";
import LanguageSelector from "./LanguageSelector";
import ThemeToggle from "./ThemeToggle";
import Avatar from "./ui/Avatar";
import { navFor } from "./navigation";

const ROLE_BADGE = {
  farmer: "badge-green",
  buyer: "badge-blue",
  admin: "badge-orange",
};

export const Logo = ({ compact = false }) => (
  <Link to="/" className="group flex shrink-0 items-center gap-2" aria-label="Krishi Sahayak home">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-green-600 text-white shadow-md transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-105">
      <FaLeaf />
    </span>
    {!compact && (
      <span className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
        Krishi <span className="text-green-600 dark:text-green-400">Sahayak</span>
      </span>
    )}
  </Link>
);

const Navbar = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);

  const links = navFor(isAuthenticated ? user : null);
  const label = (item) => t(item.labelKey, item.label);

  // Close menus whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  // Shadow once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Profile dropdown: close on outside click / Escape
  useEffect(() => {
    if (!profileOpen) return undefined;
    const onClick = (e) => profileRef.current && !profileRef.current.contains(e.target) && setProfileOpen(false);
    const onKey = (e) => e.key === "Escape" && setProfileOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  // Lock page scroll while the phone menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const desktopLink = ({ isActive }) =>
    `relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-green-500 after:transition-transform after:duration-300 ${
      isActive
        ? "text-green-700 after:scale-x-100 dark:text-green-400"
        : "text-gray-600 after:scale-x-0 hover:text-gray-900 hover:after:scale-x-100 dark:text-gray-300 dark:hover:text-white"
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-gray-200/80 bg-white/85 shadow-sm backdrop-blur-xl dark:border-gray-800/80 dark:bg-gray-950/85"
          : "border-transparent bg-white/70 backdrop-blur-md dark:bg-gray-950/70"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Logo />

        {/* Desktop links */}
        <div className="hidden items-center gap-1 lg:flex">
          {links
            .filter((item) => !item.menuOnly)
            .map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={desktopLink}>
                {label(item)}
              </NavLink>
            ))}
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden sm:block">
            <LanguageSelector />
          </div>
          <ThemeToggle />

          {isAuthenticated ? (
            <div className="relative hidden lg:block" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full border border-gray-200 py-1 pl-1 pr-3 transition-colors hover:border-green-400 dark:border-gray-700"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
              >
                <Avatar user={user} size="sm" />
                <span className="max-w-[8rem] truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                  {user?.name?.split(" ")[0]}
                </span>
                <FaChevronDown className={`text-xs text-gray-500 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl animate-scale-in dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-center gap-3 border-b border-gray-100 p-4 dark:border-gray-800">
                    <Avatar user={user} />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                      <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                      <span className={`badge mt-1 capitalize ${ROLE_BADGE[user?.role] || "badge-gray"}`}>{user?.role}</span>
                    </div>
                  </div>
                  <div className="p-1.5">
                    {user?.role !== "admin" && (
                      <Link
                        to="/profile"
                        role="menuitem"
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                      >
                        <FaUserCircle className="text-gray-400" /> {t("navbar.profile", "Profile")}
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      role="menuitem"
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                    >
                      <FaSignOutAlt /> {t("navbar.logout", "Logout")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/login" className="btn btn-ghost">
                {t("navbar.login", "Login")}
              </Link>
              <Link to="/register" className="btn btn-primary">
                {t("navbar.register", "Register")}
              </Link>
            </div>
          )}

          <button
            onClick={() => setMenuOpen((open) => !open)}
            className="btn-icon text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-800 lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="relative h-5 w-5">
              <FaBars className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${menuOpen ? "rotate-90 opacity-0" : "opacity-100"}`} />
              <FaTimes className={`absolute inset-0 h-5 w-5 transition-all duration-300 ${menuOpen ? "opacity-100" : "-rotate-90 opacity-0"}`} />
            </span>
          </button>
        </div>
      </nav>

      {/* Phone / tablet menu */}
      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 lg:hidden">
          <div className="absolute inset-0 bg-gray-900/40 animate-fade-in" onClick={() => setMenuOpen(false)} />
          <div className="relative max-h-full overflow-y-auto border-t border-gray-100 bg-white px-4 pb-8 pt-4 shadow-xl animate-slide-down dark:border-gray-800 dark:bg-gray-950">
            {isAuthenticated && (
              <div className="mb-4 flex items-center gap-3 rounded-2xl bg-gray-50 p-3 dark:bg-gray-900">
                <Avatar user={user} />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="truncate text-xs text-gray-500 dark:text-gray-400">{user?.email}</p>
                </div>
                <span className={`badge ml-auto capitalize ${ROLE_BADGE[user?.role] || "badge-gray"}`}>{user?.role}</span>
              </div>
            )}

            <ul className="space-y-1">
              {links.map((item, index) => (
                <li key={item.to} className="animate-fade-up" style={{ animationDelay: `${index * 40}ms` }}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex min-h-[52px] items-center gap-3 rounded-xl px-4 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-900"
                      }`
                    }
                  >
                    <item.icon className="text-lg opacity-70" />
                    {label(item)}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="my-5 border-t border-gray-100 dark:border-gray-800" />
            <LanguageSelector isMobile onLanguageSelect={() => setMenuOpen(false)} />
            <div className="my-5 border-t border-gray-100 dark:border-gray-800" />

            {isAuthenticated ? (
              <button onClick={handleLogout} className="btn btn-secondary w-full text-red-600 dark:text-red-400">
                <FaSignOutAlt /> {t("navbar.logout", "Logout")}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link to="/login" className="btn btn-secondary">
                  {t("navbar.login", "Login")}
                </Link>
                <Link to="/register" className="btn btn-primary">
                  {t("navbar.register", "Register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
