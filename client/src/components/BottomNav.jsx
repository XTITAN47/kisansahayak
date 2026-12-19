import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { navFor } from "./navigation";

/**
 * App-style tab bar for signed-in users on phones: the main sections are
 * always one thumb-tap away instead of hidden behind the hamburger menu.
 */
const BottomNav = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  if (!isAuthenticated) return null;

  const items = navFor(user).filter((item) => item.mobile).slice(0, 5);

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 pb-safe backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95 md:hidden"
      aria-label="Primary"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around">
        {items.map((item) => (
          <li key={item.to} className="flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-8 w-12 items-center justify-center rounded-full transition-all duration-300 ${
                      isActive ? "scale-105 bg-green-100 dark:bg-green-900/50" : "group-active:scale-90"
                    }`}
                  >
                    <item.icon className="text-lg" />
                  </span>
                  <span className="max-w-[4.5rem] truncate">{t(item.labelKey, item.label)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BottomNav;
