import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaSearch, FaMapMarkerAlt, FaShoppingCart, FaTimes } from "react-icons/fa";
import axiosInstance from "../utils/axiosConfig";
import Loader from "../components/Loader";
import { FARMING_CATEGORIES, getCategoryById } from "../utils/farmingCategories";

const formatINR = (value) =>
  `₹${Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const MarketplacePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const isBuyer = isAuthenticated && user?.role === "buyer";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [organicOnly, setOrganicOnly] = useState(false);

  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState("");
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    axiosInstance
      .get("/api/products")
      .then(({ data }) => setProducts(data.data || []))
      .catch(() => toast.error("Failed to load products"))
      .finally(() => setLoading(false));
  }, []);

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
    const sorters = {
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      priceLow: (a, b) => a.price - b.price,
      priceHigh: (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(sorters[sortBy]);
  }, [products, search, category, sortBy, organicOnly]);

  const openBuy = (product) => {
    if (!isAuthenticated) {
      toast.info("Please log in as a buyer to purchase");
      navigate("/login");
      return;
    }
    setSelected(product);
    setQuantity("1");
  };

  const qty = parseFloat(quantity);
  const qtyValid = Number.isFinite(qty) && qty > 0 && selected && qty <= selected.quantityAvailable;

  const confirmPurchase = async () => {
    if (!qtyValid) return;
    setBuying(true);
    try {
      const { data } = await axiosInstance.post("/api/purchases", {
        productId: selected._id,
        quantity: qty,
      });
      toast.success(
        `Bought ${qty} ${selected.unit} of ${selected.name} for ${formatINR(data.purchase.totalRevenue)}`
      );
      setProducts((prev) =>
        prev.map((p) =>
          p._id === selected._id ? { ...p, quantityAvailable: data.remainingQuantity } : p
        )
      );
      setSelected(null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Purchase failed");
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">Marketplace</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Buy fresh produce directly from farmers
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 mb-8 border border-gray-100 dark:border-gray-700 grid gap-4 md:grid-cols-12 items-center">
        <div className="relative md:col-span-5">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, farmers or cities"
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="md:col-span-3 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="all">All categories</option>
          {categoriesInUse.map((c) => (
            <option key={c._id} value={c._id}>
              {c.icon} {c.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="md:col-span-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="newest">Newest</option>
          <option value="priceLow">Price: low to high</option>
          <option value="priceHigh">Price: high to low</option>
          <option value="name">Name</option>
        </select>
        <label className="md:col-span-2 flex items-center gap-2 text-gray-700 dark:text-gray-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={organicOnly}
            onChange={(e) => setOrganicOnly(e.target.checked)}
            className="h-4 w-4 accent-green-600"
          />
          Organic only
        </label>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        {visibleProducts.length} of {products.length} products
      </p>

      {visibleProducts.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          No products match your filters.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => {
            const cat = getCategoryById(product.category);
            const inStock = product.quantityAvailable > 0;
            const location = [product.farmer?.address?.city, product.farmer?.address?.state]
              .filter(Boolean)
              .join(", ");
            return (
              <div
                key={product._id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col"
              >
                <div className="relative h-32 flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-700 dark:to-gray-800 text-6xl">
                  <span aria-hidden="true">{cat?.icon || "🌱"}</span>
                  {product.isOrganic && (
                    <span className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 text-xs font-semibold rounded-full">
                      Organic
                    </span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                    {product.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                    {cat?.name || "Other"}
                  </p>
                  {product.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                  )}
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    <div>by {product.farmer?.name || "Unknown farmer"}</div>
                    {location && (
                      <div className="flex items-center gap-1">
                        <FaMapMarkerAlt className="text-green-500" /> {location}
                      </div>
                    )}
                  </div>
                  <div className="mt-auto">
                    <div className="flex items-baseline justify-between mb-3">
                      <span className="text-green-600 dark:text-green-400 font-bold text-xl">
                        {formatINR(product.price)}
                        <span className="text-sm font-normal text-gray-500"> / {product.unit}</span>
                      </span>
                      <span className={`text-xs font-medium ${inStock ? "text-gray-500 dark:text-gray-400" : "text-red-500"}`}>
                        {inStock ? `${product.quantityAvailable} ${product.unit} left` : "Out of stock"}
                      </span>
                    </div>
                    {isAuthenticated && !isBuyer ? (
                      <p className="text-center text-xs text-gray-500 dark:text-gray-400 py-2">
                        Only buyer accounts can purchase
                      </p>
                    ) : (
                      <button
                        onClick={() => openBuy(product)}
                        disabled={!inStock}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed text-white py-2 rounded-lg font-semibold transition-all"
                      >
                        <FaShoppingCart /> {isAuthenticated ? "Buy" : "Log in to buy"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Buy modal */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => !buying && setSelected(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Buy {selected.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  from {selected.farmer?.name} · {formatINR(selected.price)} / {selected.unit}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                disabled={buying}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Close"
              >
                <FaTimes />
              </button>
            </div>

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Quantity ({selected.unit}) · {selected.quantityAvailable} available
            </label>
            <input
              type="number"
              min="0"
              step="any"
              max={selected.quantityAvailable}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500 mb-2"
              autoFocus
            />
            {quantity !== "" && !qtyValid && (
              <p className="text-sm text-red-500 mb-2">
                Enter a quantity between 0 and {selected.quantityAvailable}
              </p>
            )}

            <div className="flex justify-between items-center bg-green-50 dark:bg-gray-700 rounded-lg p-3 my-4">
              <span className="text-gray-700 dark:text-gray-300">Total</span>
              <span className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatINR(qtyValid ? qty * selected.price : 0)}
              </span>
            </div>

            <button
              onClick={confirmPurchase}
              disabled={!qtyValid || buying}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold"
            >
              {buying ? "Processing..." : "Confirm purchase"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketplacePage;
