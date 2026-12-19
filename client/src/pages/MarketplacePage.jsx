import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaSearch, FaMapMarkerAlt, FaShoppingCart, FaTimes, FaLeaf, FaUser } from "react-icons/fa";
import axiosInstance from "../utils/axiosConfig";
import { FARMING_CATEGORIES, getCategoryById } from "../utils/farmingCategories";
import { apiErrorMessage, formatINR, formatQty } from "../utils/format";
import Modal from "../components/ui/Modal";
import QuantityInput from "../components/ui/QuantityInput";
import EmptyState from "../components/ui/EmptyState";
import { Spinner } from "../components/Loader";

const SORTS = [
  { id: "newest", label: "Newest" },
  { id: "priceLow", label: "Price: low to high" },
  { id: "priceHigh", label: "Price: high to low" },
  { id: "name", label: "Name A–Z" },
];

const SORTERS = {
  newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  priceLow: (a, b) => a.price - b.price,
  priceHigh: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

const SkeletonCard = () => (
  <div className="card overflow-hidden">
    <div className="skeleton h-24 rounded-none sm:h-32" />
    <div className="space-y-2 p-3 sm:p-4">
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton mt-4 h-10" />
    </div>
  </div>
);

const ProductCard = ({ product, index, onBuy, canBuy, isAuthenticated }) => {
  const cat = getCategoryById(product.category);
  const inStock = product.quantityAvailable > 0;
  const location = product.farmer?.address?.city;

  return (
    <article
      className="card card-hover group flex flex-col overflow-hidden animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
    >
      <div className="relative flex h-24 items-center justify-center bg-gradient-to-br from-green-50 to-harvest-50 text-5xl dark:from-gray-800 dark:to-gray-800/60 sm:h-32 sm:text-6xl">
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:scale-110">
          {cat?.icon || "🌱"}
        </span>
        {product.isOrganic && (
          <span className="badge badge-green absolute left-2 top-2 shadow-sm">
            <FaLeaf /> <span className="hidden xs:inline">Organic</span>
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-gray-700 backdrop-blur-[1px] dark:bg-gray-900/70 dark:text-gray-300">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{cat?.name || "Other"}</p>
        <h3 className="line-clamp-2 font-semibold leading-snug text-gray-900 dark:text-white sm:text-lg">{product.name}</h3>
        {product.description && (
          <p className="mt-1 hidden text-sm text-gray-600 line-clamp-2 dark:text-gray-400 sm:block">{product.description}</p>
        )}
        <div className="mt-2 space-y-0.5 text-xs text-gray-500 dark:text-gray-400">
          <p className="flex items-center gap-1 truncate">
            <FaUser className="shrink-0 text-gray-400" /> {product.farmer?.name || "Farmer"}
          </p>
          {location && (
            <p className="flex items-center gap-1 truncate">
              <FaMapMarkerAlt className="shrink-0 text-green-500" /> {location}
            </p>
          )}
        </div>

        <div className="mt-auto pt-3">
          <p className="font-bold text-green-600 dark:text-green-400 sm:text-xl">
            {formatINR(product.price)}
            <span className="text-xs font-normal text-gray-500 sm:text-sm"> / {product.unit}</span>
          </p>
          <p className={`mb-3 text-xs ${inStock ? "text-gray-500 dark:text-gray-400" : "text-red-500"}`}>
            {inStock ? `${formatQty(product.quantityAvailable)} ${product.unit} available` : "Out of stock"}
          </p>
          {isAuthenticated && !canBuy ? (
            <p className="rounded-lg bg-gray-50 py-2 text-center text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
              Buyer accounts can purchase
            </p>
          ) : (
            <button onClick={() => onBuy(product)} disabled={!inStock} className="btn btn-primary w-full px-3">
              <FaShoppingCart className="shrink-0" />
              <span className="truncate">{isAuthenticated ? "Buy" : "Log in to buy"}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

const MarketplacePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isBuyer = isAuthenticated && user?.role === "buyer";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState(params.get("q") || "");
  const [sortBy, setSortBy] = useState("newest");
  const [organicOnly, setOrganicOnly] = useState(false);
  const category = params.get("category") || "all";

  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("1");
  const [buying, setBuying] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    axiosInstance
      .get("/api/products")
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id === "all") next.delete("category");
    else next.set("category", id);
    setParams(next, { replace: true });
  };

  const categoriesInUse = useMemo(
    () => FARMING_CATEGORIES.filter((c) => products.some((p) => p.category === c._id)),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (category === "all" || p.category === category) &&
        (!organicOnly || p.isOrganic) &&
        (!term ||
          p.name.toLowerCase().includes(term) ||
          p.farmer?.name?.toLowerCase().includes(term) ||
          p.farmer?.address?.city?.toLowerCase().includes(term))
    );
    // In-stock items first, then the chosen order
    return [...list].sort(
      (a, b) => (b.quantityAvailable > 0) - (a.quantityAvailable > 0) || SORTERS[sortBy](a, b)
    );
  }, [products, search, category, sortBy, organicOnly]);

  const filtersActive = search || category !== "all" || organicOnly;
  const clearFilters = () => {
    setSearch("");
    setOrganicOnly(false);
    setCategory("all");
  };

  const openBuy = (product) => {
    if (!isAuthenticated) {
      toast.info("Please log in as a buyer to purchase");
      navigate("/login", { state: { from: location } });
      return;
    }
    setSelected(product);
    setQuantity(String(Math.min(1, product.quantityAvailable)));
  };

  const qty = parseFloat(quantity);
  const qtyValid = Boolean(selected) && Number.isFinite(qty) && qty > 0 && qty <= selected.quantityAvailable;

  const confirmPurchase = async () => {
    if (!qtyValid) return;
    setBuying(true);
    try {
      const { data } = await axiosInstance.post("/api/purchases", { productId: selected._id, quantity: qty });
      toast.success(`Ordered ${formatQty(qty)} ${selected.unit} of ${selected.name} · ${formatINR(data.purchase.totalRevenue)}`);
      setProducts((prev) =>
        prev.map((p) => (p._id === selected._id ? { ...p, quantityAvailable: data.remainingQuantity } : p))
      );
      setSelected(null);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Purchase failed"));
    } finally {
      setBuying(false);
    }
  };

  return (
    <div className="page">
      <header className="mb-5 animate-fade-up">
        <h1 className="page-title">Marketplace</h1>
        <p className="page-subtitle">Fresh produce, straight from the farmers who grew it.</p>
      </header>

      {/* Sticky filter bar */}
      <div className="sticky top-16 z-20 -mx-4 mb-5 border-b border-gray-200/70 bg-gray-50/90 px-4 pb-3 pt-2 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-950/90 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search produce, farmer or city"
              className="input pl-11 pr-10"
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <FaTimes />
              </button>
            )}
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input w-auto max-w-[9.5rem] shrink-0 pr-8 sm:max-w-none"
            aria-label="Sort products"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          <button
            type="button"
            onClick={() => setOrganicOnly((v) => !v)}
            className={`chip ${organicOnly ? "chip-active" : ""}`}
            aria-pressed={organicOnly}
          >
            <FaLeaf /> Organic
          </button>
          <span className="my-2 w-px shrink-0 bg-gray-200 dark:bg-gray-700" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`chip ${category === "all" ? "chip-active" : ""}`}
            aria-pressed={category === "all"}
          >
            All
          </button>
          {categoriesInUse.map((c) => (
            <button
              type="button"
              key={c._id}
              onClick={() => setCategory(c._id)}
              className={`chip ${category === c._id ? "chip-active" : ""}`}
              aria-pressed={category === c._id}
            >
              <span aria-hidden="true">{c.icon}</span> {c.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : loadError ? (
        <EmptyState
          icon="📡"
          title="Couldn't load products"
          description="Check your connection and try again."
          action={
            <button onClick={load} className="btn btn-primary">
              Retry
            </button>
          }
        />
      ) : visibleProducts.length === 0 ? (
        <EmptyState
          icon="🔍"
          title={products.length ? "No products match" : "No products yet"}
          description={products.length ? "Try a different search or category." : "Farmers haven't listed anything yet. Check back soon."}
          action={
            filtersActive && (
              <button onClick={clearFilters} className="btn btn-secondary">
                Clear filters
              </button>
            )
          }
        />
      ) : (
        <>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400" aria-live="polite">
            Showing {visibleProducts.length} of {products.length} products
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product._id}
                product={product}
                index={index}
                onBuy={openBuy}
                canBuy={isBuyer}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        </>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => !buying && setSelected(null)}
        dismissible={!buying}
        title={selected ? `Buy ${selected.name}` : ""}
        description={selected ? `from ${selected.farmer?.name || "farmer"} · ${formatINR(selected.price)} / ${selected.unit}` : ""}
        footer={
          <button onClick={confirmPurchase} disabled={!qtyValid || buying} className="btn btn-primary btn-lg w-full">
            {buying ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Confirm purchase"}
          </button>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div>
              <label htmlFor="buy-qty" className="label">
                Quantity ({selected.unit})
              </label>
              <QuantityInput
                id="buy-qty"
                value={quantity}
                onChange={setQuantity}
                min={0}
                max={selected.quantityAvailable}
                unit={selected.unit}
                invalid={quantity !== "" && !qtyValid}
              />
              <p className={quantity !== "" && !qtyValid ? "field-error" : "field-hint"}>
                {formatQty(selected.quantityAvailable)} {selected.unit} available
              </p>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4 dark:bg-green-950/40">
              <span className="text-gray-700 dark:text-gray-300">Total</span>
              <span key={qtyValid ? qty : 0} className="text-2xl font-bold text-green-600 animate-pop dark:text-green-400">
                {formatINR(qtyValid ? qty * selected.price : 0)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MarketplacePage;
