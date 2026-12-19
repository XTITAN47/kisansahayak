import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { FaLeaf, FaGithub } from "react-icons/fa";

const year = new Date().getFullYear();

/** Full footer on public pages, a slim one inside the app. */
const Footer = ({ slim = false }) => {
  const { t } = useTranslation();
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (slim) {
    return (
      <footer className="border-t border-gray-200 py-6 text-center text-xs text-gray-500 dark:border-gray-800 dark:text-gray-500">
        © {year} Krishi Sahayak · Made for Indian farmers
      </footer>
    );
  }

  const columns = [
    {
      title: "Explore",
      links: [
        { to: "/", label: t("navbar.home", "Home") },
        { to: "/marketplace", label: t("navbar.marketplace", "Marketplace") },
        { to: "/about", label: t("navbar.about", "About") },
      ],
    },
    {
      title: "Get started",
      links: isAuthenticated
        ? [{ to: "/profile", label: t("navbar.profile", "Profile") }]
        : [
            { to: "/register?role=farmer", label: "Sell as a farmer" },
            { to: "/register?role=buyer", label: "Buy fresh produce" },
            { to: "/login", label: t("navbar.login", "Login") },
          ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-green-400 to-green-600 text-white">
              <FaLeaf />
            </span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">
              Krishi <span className="text-green-600 dark:text-green-400">Sahayak</span>
            </span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-gray-600 dark:text-gray-400">
            A digital assistant for Indian farmers: manage your produce, track revenue, get AI
            farming advice in your language, and sell directly to buyers.
          </p>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-900 dark:text-white">
              {col.title}
            </h3>
            <ul className="mt-4 space-y-1">
              {col.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="inline-flex min-h-[36px] items-center text-sm text-gray-600 transition-colors hover:text-green-600 dark:text-gray-400 dark:hover:text-green-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-200 dark:border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-gray-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} Krishi Sahayak. All rights reserved.</p>
          <a
            href="https://github.com/XTITAN47/kisansahayak"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-green-600 dark:hover:text-green-400"
          >
            <FaGithub /> Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
