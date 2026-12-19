import { FaMinus, FaPlus } from "react-icons/fa";

/** Number input with large −/+ buttons, comfortable for thumbs on phones. */
const QuantityInput = ({ value, onChange, min = 0, max, step = 1, unit, id, invalid }) => {
  const num = parseFloat(value);
  const clamp = (n) => {
    let next = Math.round(n * 100) / 100;
    if (next < min) next = min;
    if (max !== undefined && next > max) next = max;
    return String(next);
  };

  return (
    <div className="flex items-stretch gap-2">
      <button
        type="button"
        onClick={() => onChange(clamp((Number.isFinite(num) ? num : 0) - step))}
        className="btn-icon h-12 w-12 border border-gray-300 bg-white text-gray-700 hover:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        aria-label="Decrease"
      >
        <FaMinus />
      </button>
      <div className="relative flex-1">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`input h-12 text-center text-lg font-semibold ${unit ? "pr-14" : ""} ${invalid ? "input-error" : ""}`}
        />
        {unit && (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 dark:text-gray-400">
            {unit}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={() => onChange(clamp((Number.isFinite(num) ? num : 0) + step))}
        className="btn-icon h-12 w-12 border border-gray-300 bg-white text-gray-700 hover:border-green-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
        aria-label="Increase"
      >
        <FaPlus />
      </button>
    </div>
  );
};

export default QuantityInput;
