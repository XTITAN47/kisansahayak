// Shared display formatting so every page shows money, quantities and dates the same way

export const formatINR = (value, { decimals = 2 } = {}) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  })}`;

// Compact money for tight spaces: ₹1.2L, ₹3.4K
export const formatINRCompact = (value) => {
  const n = Number(value || 0);
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1).replace(/\.0$/, "")}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1).replace(/\.0$/, "")}L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return formatINR(n);
};

export const formatQty = (value) =>
  Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

export const apiErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || error?.response?.data?.error || error?.message || fallback;
