import { FaRobot } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";

/**
 * Floating shortcut to the AI assistant for farmers on tablets/desktops.
 * On phones the bottom navigation already has an AI tab, so this is hidden
 * there instead of covering page content.
 */
const AIAssistantFab = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const { pathname } = useLocation();

  if (!isAuthenticated || user?.role !== "farmer" || pathname === "/farmer/ai-assistant") {
    return null;
  }

  return (
    <Link
      to="/farmer/ai-assistant"
      className="group fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-green-600 py-3 pl-4 pr-5 font-semibold text-white shadow-lift transition-all duration-300 animate-pop hover:-translate-y-1 hover:shadow-xl md:inline-flex"
      aria-label="Open AI Assistant"
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/20" />
        <FaRobot className="relative" />
      </span>
      <span className="text-sm">Ask AI</span>
    </Link>
  );
};

export default AIAssistantFab;
