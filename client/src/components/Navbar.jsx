import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useTranslation } from "react-i18next";
import { logout } from "../redux/slices/authSlice";
import {
  FaLeaf,
  FaBars,
  FaTimes,
  FaUser,
  FaSignOutAlt,
} from "react-icons/fa";
import LanguageSelector from "./LanguageSelector";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfile = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <nav className="bg-white dark:bg-gray-900 shadow-lg sticky top-0 z-50 transition-colors duration-200 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 py-3">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 group">
            <FaLeaf className="text-green-500 dark:text-green-400 text-2xl group-hover:rotate-12 transition-transform duration-300" />
            <span className="text-xl font-bold text-green-600 dark:text-green-400">{t('navbar.kisaan')}</span>
          </Link>

          <div className="hidden lg:flex items-center space-x-6">

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Language Selector */}
            <LanguageSelector />

            <Link
              to="/"
              className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors"
            >
              {t('navbar.home')}
            </Link>
            <Link
              to="/about"
              className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors"
            >
              {t('navbar.about')}
            </Link>
            <Link
              to="/marketplace"
              className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors"
            >
              {t('navbar.marketplace')}
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={toggleProfile}
                  className="flex items-center space-x-2 text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors focus:outline-none px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <FaUser className="text-xl" />
                  <span className="font-medium">
                    {user?.name?.split(" ")[0]}
                  </span>
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-xl py-1 z-10 border border-gray-200 dark:border-gray-700 animate-fade-in">
                    {user?.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        {t('navbar.adminDashboard')}
                      </Link>
                    )}

                    {user?.role === "farmer" && (
                      <>
                        <Link
                          to="/farmer/dashboard"
                          className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.farmerDashboard')}
                        </Link>
                        <Link
                          to="/farmer/ai-assistant"
                          className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.aiAssistant')}
                        </Link>
                      </>
                    )}

                    {user?.role === "buyer" && (
                      <Link
                        to="/buyer/purchases"
                        className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                        onClick={() => setIsProfileOpen(false)}
                      >
                        {t('navbar.myPurchases')}
                      </Link>
                    )}

                    {user?.role !== "admin" && (
                      <>
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-gray-700 hover:text-green-500 dark:hover:text-green-400 transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          {t('navbar.profile')}
                        </Link>
                      </>
                    )}

                    <button
                      onClick={() => {
                        handleLogout();
                        setIsProfileOpen(false);
                      }}
                      className="block w-full text-left px-4 py-2 text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <FaSignOutAlt />
                        <span>{t('navbar.logout')}</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  {t('navbar.login')}
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  {t('navbar.register')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={toggleMenu}
              className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 focus:outline-none p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              {isMenuOpen ? (
                <FaTimes className="text-2xl" />
              ) : (
                <FaBars className="text-2xl" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-4 pb-4 animate-slide-up">
            <div className="flex flex-col space-y-4">
              {/* Theme Toggle for Mobile */}
              <div className="flex justify-start">
                <ThemeToggle />
              </div>
              
              {/* Language Selector for Mobile - moved to first position */}
              <div className="py-2 border-t border-b border-gray-200 dark:border-gray-700">
                <LanguageSelector isMobile={true} onLanguageSelect={toggleMenu} />
              </div>
              <Link
                to="/"
                className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                onClick={toggleMenu}
              >
                {t('navbar.home')}
              </Link>
              <Link
                to="/about"
                className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                onClick={toggleMenu}
              >
                {t('navbar.about')}
              </Link>
              <Link
                to="/marketplace"
                className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                onClick={toggleMenu}
              >
                {t('navbar.marketplace')}
              </Link>

              {isAuthenticated ? (
                <>
                  {user?.role === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                      onClick={toggleMenu}
                    >
                      {t('navbar.adminDashboard')}
                    </Link>
                  )}

                  {user?.role === "farmer" && (
                    <>
                      <Link
                        to="/farmer/dashboard"
                        className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                        onClick={toggleMenu}
                      >
                        {t('navbar.farmerDashboard')}
                      </Link>
                      <Link
                        to="/farmer/ai-assistant"
                        className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                        onClick={toggleMenu}
                      >
                        {t('navbar.aiAssistant')}
                      </Link>
                    </>
                  )}

                  {user?.role === "buyer" && (
                    <Link
                      to="/buyer/purchases"
                      className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                      onClick={toggleMenu}
                    >
                      {t('navbar.myPurchases')}
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                    onClick={toggleMenu}
                  >
                    {t('navbar.profile')}
                  </Link>

                  <button
                    onClick={() => {
                      handleLogout();
                      toggleMenu();
                    }}
                    className="flex items-center space-x-2 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors text-left py-2"
                  >
                    <FaSignOutAlt />
                    <span>{t('navbar.logout')}</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/login"
                    className="text-gray-700 dark:text-gray-300 hover:text-green-500 dark:hover:text-green-400 transition-colors py-2"
                    onClick={toggleMenu}
                  >
                    {t('navbar.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all text-center shadow-md"
                    onClick={toggleMenu}
                  >
                    {t('navbar.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
