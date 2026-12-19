import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  FaRobot,
  FaBoxOpen,
  FaChartLine,
  FaStore,
  FaArrowRight,
  FaMicrophone,
  FaLanguage,
  FaUserPlus,
  FaSeedling,
  FaHandshake,
  FaMapMarkerAlt,
} from "react-icons/fa";
import axiosInstance from "../utils/axiosConfig";
import { FARMING_CATEGORIES, getCategoryById } from "../utils/farmingCategories";
import { formatINR } from "../utils/format";
import Reveal from "../components/ui/Reveal";

/* Decorative app preview shown in the hero */
const HeroPreview = () => (
  <div className="relative mx-auto h-[340px] w-full max-w-md sm:h-[400px]" aria-hidden="true">
    <div className="absolute -right-6 -top-6 h-48 w-48 rounded-full bg-harvest-300/40 blur-3xl dark:bg-harvest-500/20" />
    <div className="absolute -bottom-8 -left-6 h-56 w-56 rounded-full bg-green-300/50 blur-3xl dark:bg-green-700/30" />

    {/* Revenue card */}
    <div className="card absolute left-0 top-4 w-[62%] p-4 animate-float sm:p-5">
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Revenue this month</p>
      <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">₹48,250</p>
      <p className="mt-0.5 text-xs font-semibold text-green-600 dark:text-green-400">▲ 18% vs last month</p>
      <div className="mt-3 flex h-14 items-end gap-1.5">
        {[35, 50, 30, 65, 45, 80, 70].map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t bg-gradient-to-t from-green-500 to-green-300 animate-fade-up"
            style={{ height: `${h}%`, animationDelay: `${300 + i * 80}ms` }}
          />
        ))}
      </div>
    </div>

    {/* Product card */}
    <div className="card absolute right-0 top-28 w-[52%] overflow-hidden animate-float-slow sm:top-32">
      <div className="flex h-20 items-center justify-center bg-gradient-to-br from-harvest-100 to-green-100 text-4xl dark:from-gray-800 dark:to-gray-800">
        🥭
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-gray-900 dark:text-white">Alphonso Mango</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">Ratnagiri · 48 dozen</p>
        <p className="mt-1 text-sm font-bold text-green-600 dark:text-green-400">₹600 / dozen</p>
      </div>
    </div>

    {/* AI chat bubble */}
    <div className="card absolute bottom-2 left-4 w-[70%] p-3 animate-float sm:bottom-4" style={{ animationDelay: "1.5s" }}>
      <div className="flex items-start gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs text-white">
          <FaRobot />
        </span>
        <div className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">
          <p className="font-semibold text-gray-900 dark:text-white">गेहूं के लिए कौन सा खाद?</p>
          <p>DAP at sowing, urea after the 1st and 2nd irrigation.</p>
        </div>
      </div>
    </div>
  </div>
);

const HomePage = () => {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const [products, setProducts] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/products")
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const stats = useMemo(() => {
    const farmers = new Set(products.map((p) => p.farmer?._id).filter(Boolean));
    const categories = new Set(products.map((p) => p.category));
    return [
      { value: products.length, label: "Products listed" },
      { value: farmers.size, label: "Farmers selling" },
      { value: categories.size, label: "Categories" },
    ];
  }, [products]);

  const fresh = useMemo(
    () =>
      [...products]
        .filter((p) => p.quantityAvailable > 0)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4),
    [products]
  );

  const role = isAuthenticated ? user?.role : null;
  const heroActions = {
    farmer: [
      { to: "/farmer/dashboard", label: t("homePage.goToDashboard"), primary: true },
      { to: "/farmer/ai-assistant", label: t("homePage.aiAssistant") },
    ],
    buyer: [
      { to: "/marketplace", label: t("navbar.marketplace"), primary: true },
      { to: "/buyer/purchases", label: t("navbar.myPurchases") },
    ],
    admin: [{ to: "/admin/dashboard", label: t("navbar.adminDashboard"), primary: true }],
    guest: [
      { to: "/register?role=farmer", label: t("homePage.joinAsFarmer"), primary: true },
      { to: "/marketplace", label: t("homePage.shopProduce", "Shop fresh produce") },
    ],
  }[role || "guest"];

  const features = [
    {
      icon: <FaRobot />,
      title: t("homePage.aiAssistantTitle"),
      desc: t("homePage.aiAssistantDesc"),
      tags: [
        { icon: <FaMicrophone />, label: "Voice" },
        { icon: <FaLanguage />, label: "13 languages" },
      ],
    },
    {
      icon: <FaBoxOpen />,
      title: t("homePage.productManagementTitle"),
      desc: t("homePage.productManagementDesc"),
    },
    {
      icon: <FaChartLine />,
      title: t("homePage.revenueTitle", "Revenue Tracking"),
      desc: t(
        "homePage.revenueDesc",
        "See what sells, when it sells and how much you earn with clear charts for every week, month and year."
      ),
    },
    {
      icon: <FaStore />,
      title: t("homePage.marketplaceTitle", "Direct Marketplace"),
      desc: t(
        "homePage.marketplaceDesc",
        "Buyers purchase straight from your farm. Stock updates automatically after every sale."
      ),
    },
  ];

  const steps = [
    {
      icon: <FaUserPlus />,
      title: t("homePage.step1Title", "Create your account"),
      desc: t("homePage.step1Desc", "Sign up in seconds with Google or your phone number, as a farmer or a buyer."),
    },
    {
      icon: <FaSeedling />,
      title: t("homePage.step2Title", "List your produce"),
      desc: t("homePage.step2Desc", "Add products with price and stock, or update stock just by speaking to the AI assistant."),
    },
    {
      icon: <FaHandshake />,
      title: t("homePage.step3Title", "Sell and grow"),
      desc: t("homePage.step3Desc", "Buyers order directly from you and every sale shows up in your revenue dashboard."),
    },
  ];

  return (
    <div className="overflow-x-hidden">
      {/* ---------------- Hero ---------------- */}
      <section className="relative">
        <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-green-50 via-green-50/60 to-transparent dark:from-green-950/40 dark:via-transparent" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="text-center lg:text-left">
            <span className="badge badge-green animate-fade-up px-3 py-1">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
              </span>
              {t("homePage.badge")}
            </span>
            <h1
              className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-gray-900 text-balance animate-fade-up dark:text-white sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "80ms" }}
            >
              {t("homePage.heroTitle")}
            </h1>
            <p
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-gray-600 animate-fade-up dark:text-gray-300 sm:text-lg lg:mx-0"
              style={{ animationDelay: "160ms" }}
            >
              {t("homePage.heroDescription")}. {t("homePage.heroSubDescription")}.
            </p>
            <div
              className="mt-8 flex flex-col gap-3 animate-fade-up xs:flex-row xs:justify-center lg:justify-start"
              style={{ animationDelay: "240ms" }}
            >
              {heroActions.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  className={`btn btn-lg group ${action.primary ? "btn-primary" : "btn-secondary"}`}
                >
                  {action.label}
                  {action.primary && <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />}
                </Link>
              ))}
            </div>

            <dl
              className="mx-auto mt-10 grid max-w-md grid-cols-3 gap-4 animate-fade-up lg:mx-0"
              style={{ animationDelay: "320ms" }}
            >
              {stats.map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <dt className="order-2 text-xs text-gray-500 dark:text-gray-400">{stat.label}</dt>
                  <dd className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                    {loaded ? stat.value : <span className="skeleton inline-block h-8 w-10" />}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hidden animate-fade-in sm:block" style={{ animationDelay: "200ms" }}>
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* ---------------- Categories ---------------- */}
      <section className="border-y border-gray-100 bg-white py-6 dark:border-gray-900 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
            {FARMING_CATEGORIES.slice(0, 12).map((category) => (
              <Link key={category._id} to={`/marketplace?category=${category._id}`} className="chip">
                <span aria-hidden="true">{category.icon}</span> {category.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
            {t("homePage.toolsToGrow")}
          </h2>
          <p className="mt-3 text-gray-600 dark:text-gray-400">
            {t("homePage.toolsSubtitle", "Everything a modern farm business needs, designed to work on any phone.")}
          </p>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 90} className="card card-hover group p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-xl text-green-700 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 dark:bg-green-900/40 dark:text-green-300">
                {feature.icon}
              </div>
              <h3 className="mt-5 text-lg font-semibold text-gray-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{feature.desc}</p>
              {feature.tags && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {feature.tags.map((tag) => (
                    <span key={tag.label} className="badge badge-gray">
                      {tag.icon} {tag.label}
                    </span>
                  ))}
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="bg-white py-16 dark:bg-gray-900/40 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
              {t("homePage.howItWorks", "How it works")}
            </h2>
          </Reveal>
          <ol className="relative mt-12 grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16.6%] right-[16.6%] top-7 hidden h-0.5 bg-gradient-to-r from-green-200 via-green-400 to-green-200 dark:from-green-900 dark:via-green-700 dark:to-green-900 md:block" />
            {steps.map((step, index) => (
              <Reveal as="li" key={step.title} delay={index * 120} className="relative text-center">
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 text-xl text-white shadow-lift">
                  {step.icon}
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-harvest-400 text-xs font-bold text-gray-900">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-gray-600 dark:text-gray-400">{step.desc}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Fresh from farms ---------------- */}
      {fresh.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">
                {t("homePage.freshTitle", "Fresh from the farms")}
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                {t("homePage.freshSubtitle", "The latest produce listed by farmers.")}
              </p>
            </div>
            <Link to="/marketplace" className="btn btn-secondary group">
              {t("homePage.viewAll", "View all")}
              <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {fresh.map((product, index) => {
              const cat = getCategoryById(product.category);
              return (
                <Reveal key={product._id} delay={index * 80}>
                  <Link to={`/marketplace?category=${product.category}`} className="card card-hover block overflow-hidden">
                    <div className="flex h-24 items-center justify-center bg-gradient-to-br from-green-50 to-harvest-50 text-5xl dark:from-gray-800 dark:to-gray-800 sm:h-32">
                      <span className="transition-transform duration-300 hover:scale-110" aria-hidden="true">
                        {cat?.icon || "🌱"}
                      </span>
                    </div>
                    <div className="p-3 sm:p-4">
                      <p className="truncate font-semibold text-gray-900 dark:text-white">{product.name}</p>
                      {product.farmer?.address?.city && (
                        <p className="flex items-center gap-1 truncate text-xs text-gray-500 dark:text-gray-400">
                          <FaMapMarkerAlt className="shrink-0" /> {product.farmer.address.city}
                        </p>
                      )}
                      <p className="mt-2 text-sm font-bold text-green-600 dark:text-green-400">
                        {formatINR(product.price)}
                        <span className="font-normal text-gray-500"> / {product.unit}</span>
                      </p>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------------- CTA ---------------- */}
      {!isAuthenticated && (
        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 to-green-800 px-6 py-12 text-center shadow-lift sm:px-12 sm:py-16">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-harvest-400/20 blur-2xl" />
            <h2 className="relative text-3xl font-bold text-white text-balance sm:text-4xl">
              {t("homePage.readyToModernize")}
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-green-100">{t("homePage.modernizeDescription")}</p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 xs:flex-row">
              <Link to="/register?role=farmer" className="btn btn-lg btn-accent">
                {t("homePage.getStarted")}
              </Link>
              <Link to="/register?role=buyer" className="btn btn-lg border border-white/40 text-white hover:bg-white/10">
                {t("homePage.joinAsBuyer", "I want to buy")}
              </Link>
            </div>
          </Reveal>
        </section>
      )}
    </div>
  );
};

export default HomePage;
