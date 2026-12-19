import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "./Navbar";
import Footer from "./Footer";
import BottomNav from "./BottomNav";
import AIAssistantFab from "./AIAssistantFab";
import { PageLoader } from "./Loader";

const APP_ROUTES = /^\/(farmer|buyer|admin|profile|complete-signup)/;
const FULL_HEIGHT_ROUTES = ["/farmer/ai-assistant"];

const Layout = () => {
  const { pathname } = useLocation();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const inApp = APP_ROUTES.test(pathname);
  const fullHeight = FULL_HEIGHT_ROUTES.includes(pathname);

  return (
    <div className={`flex min-h-[100dvh] flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-gray-950 dark:text-gray-100 ${isAuthenticated ? "pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0" : ""}`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-green-600 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-grow">
        {/* Re-keyed per page so each navigation fades in */}
        <div key={pathname} className="animate-fade-in">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      {!fullHeight && <Footer slim={inApp} />}
      <BottomNav />
      <AIAssistantFab />
    </div>
  );
};

export default Layout;
