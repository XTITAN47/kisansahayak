import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import Loader from "../components/Loader";
import { FaLeaf, FaRobot, FaChartLine, FaUsers } from "react-icons/fa";

const HomePage = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth);

  if (loading) {
    return <Loader />;
  }

  return (
    <div>
      {/* Hero Section - Farmer-Centric */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-gradient-to-b from-green-50 to-white dark:from-gray-800 dark:to-gray-900 transition-colors duration-200">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 dark:opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
        <div className="relative z-10 w-full">
          <div className="max-w-2xl mx-auto text-center px-4">
            <div className="inline-block bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 text-xs font-semibold rounded-full px-3 py-1 mb-6 shadow-sm border border-green-200 dark:border-green-700 animate-fade-in">
              <span className="uppercase tracking-wider">
                {t('homePage.badge')}
              </span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 text-gray-900 dark:text-white animate-slide-up">
              {t('homePage.heroTitle')}
            </h1>
            <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 mb-10 animate-fade-in">
              {t('homePage.heroDescription')}
              <br className="hidden md:block" />
              {t('homePage.heroSubDescription')}
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in">
              {isAuthenticated && user?.role === "farmer" ? (
                <>
                  <Link
                    to="/farmer/dashboard"
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:from-green-600 hover:to-green-700"
                  >
                    {t('homePage.goToDashboard')}
                  </Link>
                  <Link
                    to="/farmer/ai-assistant"
                    className="border-2 border-green-500 dark:border-green-400 text-green-600 dark:text-green-400 px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-green-50 dark:hover:bg-gray-800"
                  >
                    {t('homePage.aiAssistant')}
                  </Link>
                </>
              ) : isAuthenticated && user?.role === "buyer" ? (
                <>
                  <Link
                    to="/marketplace"
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:from-green-600 hover:to-green-700"
                  >
                    {t('navbar.marketplace')}
                  </Link>
                  <Link
                    to="/buyer/purchases"
                    className="border-2 border-green-500 dark:border-green-400 text-green-600 dark:text-green-400 px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-green-50 dark:hover:bg-gray-800"
                  >
                    {t('navbar.myPurchases')}
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:from-green-600 hover:to-green-700"
                  >
                    {t('homePage.joinAsFarmer')}
                  </Link>
                  <Link
                    to="/about"
                    className="border-2 border-green-500 dark:border-green-400 text-green-600 dark:text-green-400 px-8 py-3 text-lg rounded-xl font-bold shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-green-50 dark:hover:bg-gray-800"
                  >
                    {t('homePage.learnMore')}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 transition-colors duration-200">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-16 text-gray-900 dark:text-white">
            {t('homePage.toolsToGrow')}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl text-center transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 transform transition-transform group-hover:scale-110">
                <FaRobot className="text-green-500 dark:text-green-400 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{t('homePage.aiAssistantTitle')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('homePage.aiAssistantDesc')}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl text-center transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 transform transition-transform group-hover:scale-110">
                <FaLeaf className="text-green-500 dark:text-green-400 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{t('homePage.productManagementTitle')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('homePage.productManagementDesc')}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl text-center transition-all duration-300 shadow-lg hover:shadow-xl hover:-translate-y-2 border border-gray-100 dark:border-gray-700">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6 transform transition-transform group-hover:scale-110">
                <FaChartLine className="text-green-500 dark:text-green-400 text-3xl" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{t('homePage.orderTrackingTitle')}</h3>
              <p className="text-gray-600 dark:text-gray-400">
                {t('homePage.orderTrackingDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-white to-green-50 dark:from-gray-800 dark:to-gray-900 transition-colors duration-200">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-to-r from-green-600 to-green-700 dark:from-green-700 dark:to-green-800 rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-7/12 p-12">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                  {t('homePage.readyToModernize')}
                </h2>
                <p className="text-green-100 dark:text-green-200 mb-8 text-lg">
                  {t('homePage.modernizeDescription')}
                </p>
                <div className="flex gap-4">
                  <Link
                    to="/register"
                    className="bg-white dark:bg-gray-100 text-green-700 dark:text-green-800 hover:bg-green-50 dark:hover:bg-white px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 font-bold hover:-translate-y-0.5"
                  >
                    {t('homePage.getStarted')}
                  </Link>
                  <Link
                    to="/about"
                    className="border-2 border-white text-white hover:bg-white/20 px-8 py-3 rounded-xl shadow-lg transition-all duration-300 font-bold hover:-translate-y-0.5"
                  >
                    {t('homePage.learnMore')}
                  </Link>
                </div>
              </div>
              <div className="md:w-5/12 p-6 md:p-0">
                <div className="bg-white/30 dark:bg-white/20 backdrop-blur-sm h-full w-full rounded-3xl flex items-center justify-center p-12">
                  <div className="text-center">
                    <div className="bg-green-700/40 dark:bg-green-800/50 rounded-3xl p-8 backdrop-blur-sm">
                      <FaUsers className="text-6xl text-white mx-auto mb-4 animate-pulse-slow" />
                      <span className="text-4xl font-bold text-white block mb-2">
                        {t('homePage.joinNow')}
                      </span>
                      <span className="text-green-50 dark:text-green-100 text-lg">{t('homePage.empoweringFarmers')}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
