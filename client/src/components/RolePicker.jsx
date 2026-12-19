import { FaSeedling, FaShoppingBasket, FaCheckCircle } from "react-icons/fa";

const ROLES = [
  { id: "farmer", icon: FaSeedling, title: "I'm a farmer", desc: "Sell produce, track revenue" },
  { id: "buyer", icon: FaShoppingBasket, title: "I'm a buyer", desc: "Buy directly from farms" },
];

/** Two large tappable cards for choosing farmer / buyer */
const RolePicker = ({ value, onChange }) => (
  <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-3">
    {ROLES.map(({ id, icon: Icon, title, desc }) => {
      const active = value === id;
      return (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(id)}
          className={`relative flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition-all duration-200 active:scale-[0.98] sm:p-4 ${
            active
              ? "border-green-500 bg-green-50 shadow-md dark:border-green-500 dark:bg-green-950/40"
              : "border-gray-200 hover:border-green-300 dark:border-gray-700 dark:hover:border-green-700"
          }`}
        >
          {active && <FaCheckCircle className="absolute right-3 top-3 text-green-600 animate-pop dark:text-green-400" />}
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg transition-colors ${
              active ? "bg-green-600 text-white" : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400"
            }`}
          >
            <Icon />
          </span>
          <span className="text-sm font-semibold text-gray-900 dark:text-white">{title}</span>
          <span className="text-xs leading-snug text-gray-500 dark:text-gray-400">{desc}</span>
        </button>
      );
    })}
  </div>
);

export default RolePicker;
