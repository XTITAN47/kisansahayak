import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { FaPlus, FaEdit, FaTrash, FaSearch, FaCashRegister, FaLeaf, FaTimes } from "react-icons/fa";
import { getFarmerProducts, deleteProduct } from "../../redux/slices/productSlice";
import { recordSale } from "../../redux/slices/saleSlice";
import { getCategoryById } from "../../utils/farmingCategories";
import { formatINR, formatQty } from "../../utils/format";
import Modal from "../../components/ui/Modal";
import QuantityInput from "../../components/ui/QuantityInput";
import EmptyState from "../../components/ui/EmptyState";
import { Spinner } from "../../components/Loader";

const LOW_STOCK = 5;
const today = () => new Date().toISOString().split("T")[0];

const StockBadge = ({ product }) => {
  const q = product.quantityAvailable;
  const cls = q === 0 ? "badge-red" : q <= LOW_STOCK ? "badge-orange" : "badge-green";
  return <span className={`badge ${cls}`}>{q === 0 ? "Sold out" : `${formatQty(q)} ${product.unit}`}</span>;
};

const CategoryIcon = ({ product, className = "h-11 w-11 text-2xl" }) => {
  const cat = getCategoryById(product.category?._id || product.category);
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-xl bg-green-50 dark:bg-gray-800 ${className}`} aria-hidden="true">
      {cat?.icon || "🌱"}
    </span>
  );
};

const Actions = ({ product, onSell, onDelete, compact }) => (
  <div className={`flex items-center gap-2 ${compact ? "" : "justify-end"}`}>
    <button
      onClick={() => onSell(product)}
      disabled={product.quantityAvailable === 0}
      className={`btn btn-primary ${compact ? "flex-1" : "btn-sm"}`}
    >
      <FaCashRegister /> Sold
    </button>
    <Link
      to={`/farmer/products/edit/${product._id}`}
      className="btn-icon border border-gray-200 text-blue-600 hover:bg-blue-50 dark:border-gray-700 dark:text-blue-400 dark:hover:bg-blue-950/40"
      aria-label={`Edit ${product.name}`}
      title="Edit"
    >
      <FaEdit />
    </Link>
    <button
      onClick={() => onDelete(product)}
      className="btn-icon border border-gray-200 text-red-600 hover:bg-red-50 dark:border-gray-700 dark:text-red-400 dark:hover:bg-red-950/40"
      aria-label={`Delete ${product.name}`}
      title="Delete"
    >
      <FaTrash />
    </button>
  </div>
);

const ProductsPage = () => {
  const dispatch = useDispatch();
  const { farmerProducts = [], loading } = useSelector((state) => state.products);
  const [fetched, setFetched] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toSell, setToSell] = useState(null);
  const [saleQty, setSaleQty] = useState("");
  const [saleDate, setSaleDate] = useState(today());
  const [selling, setSelling] = useState(false);

  useEffect(() => {
    dispatch(getFarmerProducts()).finally(() => setFetched(true));
  }, [dispatch]);

  const counts = useMemo(
    () => ({
      all: farmerProducts.length,
      inStock: farmerProducts.filter((p) => p.quantityAvailable > LOW_STOCK).length,
      low: farmerProducts.filter((p) => p.quantityAvailable > 0 && p.quantityAvailable <= LOW_STOCK).length,
      out: farmerProducts.filter((p) => p.quantityAvailable === 0).length,
    }),
    [farmerProducts]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const match = {
      all: () => true,
      inStock: (p) => p.quantityAvailable > LOW_STOCK,
      low: (p) => p.quantityAvailable > 0 && p.quantityAvailable <= LOW_STOCK,
      out: (p) => p.quantityAvailable === 0,
    }[filter];
    return farmerProducts.filter((p) => match(p) && (!term || p.name.toLowerCase().includes(term)));
  }, [farmerProducts, search, filter]);

  const openSell = (product) => {
    setToSell(product);
    setSaleQty("1");
    setSaleDate(today());
  };

  const qty = parseFloat(saleQty);
  const qtyValid = Boolean(toSell) && Number.isFinite(qty) && qty > 0 && qty <= toSell.quantityAvailable;

  const confirmSale = async () => {
    if (!qtyValid || !saleDate) return;
    setSelling(true);
    try {
      const res = await dispatch(recordSale({ productId: toSell._id, quantitySold: qty, saleDate })).unwrap();
      toast.success(`Sale recorded · ${formatINR(res.sale.totalRevenue)}`);
      setToSell(null);
      dispatch(getFarmerProducts());
    } catch (error) {
      toast.error(error || "Failed to record sale");
    } finally {
      setSelling(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await dispatch(deleteProduct(toDelete._id)).unwrap();
    } catch {
      /* toast shown by the slice */
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  const FILTERS = [
    { id: "all", label: "All" },
    { id: "inStock", label: "In stock" },
    { id: "low", label: "Low stock" },
    { id: "out", label: "Sold out" },
  ];

  const firstLoad = !fetched && loading && farmerProducts.length === 0;

  return (
    <div className="page">
      <div className="mb-5 flex items-end justify-between gap-4 animate-fade-up">
        <div>
          <h1 className="page-title">My products</h1>
          <p className="page-subtitle">Update stock, record sales and edit listings.</p>
        </div>
        <Link to="/farmer/products/add" className="btn btn-primary shrink-0">
          <FaPlus /> <span className="hidden xs:inline">Add product</span>
        </Link>
      </div>

      {/* Search + filters */}
      <div className="mb-5 space-y-3">
        <div className="relative max-w-md">
          <FaSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your products"
            className="input pl-11 pr-10"
            aria-label="Search products"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-gray-400"
              aria-label="Clear search"
            >
              <FaTimes />
            </button>
          )}
        </div>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`chip ${filter === f.id ? "chip-active" : ""}`}
              aria-pressed={filter === f.id}
            >
              {f.label}
              <span className={`rounded-full px-1.5 text-xs ${filter === f.id ? "bg-white/20" : "bg-gray-100 dark:bg-gray-800"}`}>
                {counts[f.id]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {firstLoad ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-28 md:h-16" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <EmptyState
          icon={farmerProducts.length ? "🔍" : "🧺"}
          title={farmerProducts.length ? "No products match" : "No products yet"}
          description={
            farmerProducts.length
              ? "Try another search or filter."
              : "List your first product and it will appear in the marketplace."
          }
          action={
            farmerProducts.length ? (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
              >
                Show all
              </button>
            ) : (
              <Link to="/farmer/products/add" className="btn btn-primary">
                <FaPlus /> Add product
              </Link>
            )
          }
        />
      ) : (
        <>
          {/* Phones & tablets: cards */}
          <ul className="grid gap-3 sm:grid-cols-2 lg:hidden">
            {visible.map((product, i) => (
              <li
                key={product._id}
                className="card p-4 animate-fade-up"
                style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
              >
                <div className="flex items-start gap-3">
                  <CategoryIcon product={product} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold leading-snug text-gray-900 dark:text-white">{product.name}</p>
                      {product.isOrganic && <FaLeaf className="mt-1 shrink-0 text-green-500" title="Organic" />}
                    </div>
                    <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                      {formatINR(product.price)}
                      <span className="font-normal text-gray-500"> / {product.unit}</span>
                    </p>
                  </div>
                  <StockBadge product={product} />
                </div>
                <div className="mt-4">
                  <Actions product={product} onSell={openSell} onDelete={setToDelete} compact />
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop: table */}
          <div className="card hidden overflow-hidden lg:block">
            <table className="w-full text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 text-right">Price</th>
                  <th className="px-5 py-3 text-right">Stock</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {visible.map((product) => {
                  const cat = getCategoryById(product.category?._id || product.category);
                  return (
                    <tr key={product._id} className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <CategoryIcon product={product} className="h-10 w-10 text-xl" />
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-medium text-gray-900 dark:text-white">
                              {product.name}
                              {product.isOrganic && <FaLeaf className="text-green-500" title="Organic" />}
                            </p>
                            {product.description && (
                              <p className="max-w-xs truncate text-xs text-gray-500 dark:text-gray-400">{product.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-gray-600 dark:text-gray-300">{cat?.name || "Other"}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-semibold text-gray-900 dark:text-white">
                        {formatINR(product.price)} <span className="font-normal text-gray-500">/ {product.unit}</span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <StockBadge product={product} />
                      </td>
                      <td className="px-5 py-3">
                        <Actions product={product} onSell={openSell} onDelete={setToDelete} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Record sale */}
      <Modal
        open={Boolean(toSell)}
        onClose={() => !selling && setToSell(null)}
        dismissible={!selling}
        title="Record a sale"
        description={toSell ? `${toSell.name} · ${formatINR(toSell.price)} / ${toSell.unit}` : ""}
        footer={
          <div className="flex gap-3">
            <button onClick={() => setToSell(null)} disabled={selling} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={confirmSale} disabled={!qtyValid || !saleDate || selling} className="btn btn-primary flex-1">
              {selling ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Record sale"}
            </button>
          </div>
        }
      >
        {toSell && (
          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="sale-qty">
                Quantity sold ({toSell.unit})
              </label>
              <QuantityInput
                id="sale-qty"
                value={saleQty}
                onChange={setSaleQty}
                min={0}
                max={toSell.quantityAvailable}
                unit={toSell.unit}
                invalid={saleQty !== "" && !qtyValid}
              />
              <p className={saleQty !== "" && !qtyValid ? "field-error" : "field-hint"}>
                {formatQty(toSell.quantityAvailable)} {toSell.unit} in stock
              </p>
            </div>
            <div>
              <label className="label" htmlFor="sale-date">
                Sale date
              </label>
              <input
                id="sale-date"
                type="date"
                className="input"
                value={saleDate}
                max={today()}
                onChange={(e) => setSaleDate(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4 dark:bg-green-950/40">
              <span className="text-gray-700 dark:text-gray-300">Revenue</span>
              <span key={qtyValid ? qty : 0} className="text-2xl font-bold text-green-600 animate-pop dark:text-green-400">
                {formatINR(qtyValid ? qty * toSell.price : 0)}
              </span>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete */}
      <Modal
        open={Boolean(toDelete)}
        onClose={() => !deleting && setToDelete(null)}
        dismissible={!deleting}
        size="sm"
        title="Delete product?"
        footer={
          <div className="flex gap-3">
            <button onClick={() => setToDelete(null)} disabled={deleting} className="btn btn-secondary flex-1">
              Cancel
            </button>
            <button onClick={confirmDelete} disabled={deleting} className="btn btn-danger flex-1">
              {deleting ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Delete"}
            </button>
          </div>
        }
      >
        <p className="text-gray-600 dark:text-gray-300">
          <span className="font-semibold text-gray-900 dark:text-white">{toDelete?.name}</span> will be removed from the
          marketplace. Past sales stay in your revenue history. This can’t be undone.
        </p>
      </Modal>
    </div>
  );
};

export default ProductsPage;
