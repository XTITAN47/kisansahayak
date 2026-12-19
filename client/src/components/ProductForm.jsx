import { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaLeaf, FaSearch } from "react-icons/fa";
import { FARMING_CATEGORIES } from "../utils/farmingCategories";
import { formatINR } from "../utils/format";
import { Spinner } from "./Loader";

const UNITS = ["kg", "quintal", "ton", "g", "litre", "dozen", "piece", "bunch", "packet", "bag", "box"];

export const emptyProduct = {
  name: "",
  category: "",
  description: "",
  price: "",
  unit: "kg",
  quantityAvailable: "",
  isOrganic: false,
};

const validate = (f) => {
  const e = {};
  if (!f.name.trim()) e.name = "Give your product a name";
  if (!f.category) e.category = "Pick a category";
  if (!(Number(f.price) > 0)) e.price = "Enter a price above 0";
  if (!f.unit.trim()) e.unit = "Choose a unit";
  if (f.quantityAvailable === "" || Number(f.quantityAvailable) < 0) e.quantityAvailable = "Enter the quantity you have";
  return e;
};

/** Shared add / edit product form */
const ProductForm = ({ initial = emptyProduct, title, subtitle, submitLabel, onSubmit }) => {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [catSearch, setCatSearch] = useState("");

  const set = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (errors[name]) setErrors(validate(next));
  };

  const categories = FARMING_CATEGORIES.filter((c) =>
    `${c.name} ${c.description}`.toLowerCase().includes(catSearch.trim().toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`pf-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        unit: form.unit.trim(),
        quantityAvailable: Number(form.quantityAvailable),
        isOrganic: form.isOrganic,
      });
    } finally {
      setBusy(false);
    }
  };

  const total = Number(form.price) * Number(form.quantityAvailable);

  return (
    <div className="page max-w-3xl">
      <Link to="/farmer/products" className="btn btn-ghost btn-sm -ml-3 mb-3">
        <FaArrowLeft /> My products
      </Link>
      <div className="mb-6 animate-fade-up">
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <section className="card space-y-4 p-5 animate-fade-up sm:p-6" style={{ animationDelay: "60ms" }}>
          <h2 className="section-title">Basics</h2>
          <div>
            <label htmlFor="pf-name" className="label">
              Product name
            </label>
            <input
              id="pf-name"
              className={`input ${errors.name ? "input-error" : ""}`}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="e.g. Fresh tomatoes"
            />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="pf-description" className="label">
              Description <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <textarea
              id="pf-description"
              rows={3}
              className="input"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Variety, quality, how it was grown…"
              maxLength={500}
            />
          </div>
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gray-200 p-4 transition-colors hover:border-green-400 dark:border-gray-700">
            <span className="flex items-center gap-3">
              <FaLeaf className="text-green-500" />
              <span>
                <span className="block text-sm font-medium text-gray-900 dark:text-white">Organic produce</span>
                <span className="block text-xs text-gray-500 dark:text-gray-400">Grown without synthetic chemicals</span>
              </span>
            </span>
            <span className="relative inline-flex">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={form.isOrganic}
                onChange={(e) => set("isOrganic", e.target.checked)}
              />
              <span className="h-7 w-12 rounded-full bg-gray-300 transition-colors peer-checked:bg-green-500 peer-focus-visible:ring-2 peer-focus-visible:ring-green-500 dark:bg-gray-600" />
              <span className="absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 peer-checked:translate-x-5" />
            </span>
          </label>
        </section>

        <section className="card p-5 animate-fade-up sm:p-6" style={{ animationDelay: "120ms" }}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">Category</h2>
            <div className="relative w-full xs:w-56">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400" />
              <input
                type="search"
                className="input h-10 pl-9 text-sm"
                placeholder="Find category"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                aria-label="Find category"
              />
            </div>
          </div>
          <div
            id="pf-category"
            tabIndex={-1}
            role="radiogroup"
            aria-label="Category"
            className="grid max-h-72 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3"
          >
            {categories.map((c) => {
              const active = form.category === c._id;
              return (
                <button
                  key={c._id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set("category", c._id)}
                  className={`flex min-h-[52px] items-center gap-2 rounded-xl border-2 px-3 py-2 text-left text-sm transition-all active:scale-[0.98] ${
                    active
                      ? "border-green-500 bg-green-50 font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-200"
                      : "border-gray-200 text-gray-700 hover:border-green-300 dark:border-gray-700 dark:text-gray-300"
                  }`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {c.icon}
                  </span>
                  <span className="leading-tight">{c.name}</span>
                </button>
              );
            })}
            {!categories.length && <p className="col-span-full py-4 text-center text-sm text-gray-500">No category found</p>}
          </div>
          {errors.category && <p className="field-error">{errors.category}</p>}
        </section>

        <section className="card space-y-4 p-5 animate-fade-up sm:p-6" style={{ animationDelay: "180ms" }}>
          <h2 className="section-title">Price & stock</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label htmlFor="pf-price" className="label">
                Price (₹)
              </label>
              <input
                id="pf-price"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                className={`input ${errors.price ? "input-error" : ""}`}
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="40"
              />
              {errors.price && <p className="field-error">{errors.price}</p>}
            </div>
            <div>
              <label htmlFor="pf-unit" className="label">
                Per unit
              </label>
              <select id="pf-unit" className="input" value={form.unit} onChange={(e) => set("unit", e.target.value)}>
                {[...new Set([form.unit, ...UNITS])].filter(Boolean).map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="pf-quantityAvailable" className="label">
              Quantity available ({form.unit})
            </label>
            <input
              id="pf-quantityAvailable"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              className={`input ${errors.quantityAvailable ? "input-error" : ""}`}
              value={form.quantityAvailable}
              onChange={(e) => set("quantityAvailable", e.target.value)}
              placeholder="100"
            />
            {errors.quantityAvailable && <p className="field-error">{errors.quantityAvailable}</p>}
          </div>
          {total > 0 && (
            <p className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800 animate-fade-in dark:bg-green-950/40 dark:text-green-300">
              Stock value: <strong>{formatINR(total)}</strong>
            </p>
          )}
        </section>

        {/* Sticky action bar on phones */}
        <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-20 -mx-4 flex gap-3 border-t border-gray-200 bg-gray-50/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:justify-end md:border-0 md:bg-transparent md:p-0 dark:border-gray-800 dark:bg-gray-950/95 md:dark:bg-transparent">
          <Link to="/farmer/products" className="btn btn-secondary flex-1 md:flex-none">
            Cancel
          </Link>
          <button type="submit" disabled={busy} className="btn btn-primary flex-[2] md:flex-none">
            {busy ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
