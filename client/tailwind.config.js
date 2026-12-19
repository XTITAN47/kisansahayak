/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      screens: {
        xs: "400px",
      },
      fontFamily: {
        sans: [
          "Poppins",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Noto Sans",
          "sans-serif",
        ],
      },
      colors: {
        // Brand green (kept compatible with existing class names)
        green: {
          50: "#f0f9f1",
          100: "#dcf1de",
          200: "#bae3be",
          300: "#8ecd95",
          400: "#5fb06a",
          500: "#4f7942",
          600: "#3a5a31",
          700: "#2f4728",
          800: "#273921",
          900: "#22301d",
        },
        // Warm accent for highlights and secondary actions
        harvest: {
          50: "#fff8eb",
          100: "#feeac7",
          200: "#fdd48a",
          300: "#fcb84d",
          400: "#f9a826",
          500: "#ec8a0c",
          600: "#d06807",
          700: "#ad4a0a",
        },
        yellow: {
          500: "#f9a826",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,24,16,0.04), 0 4px 16px rgba(16,24,16,0.06)",
        lift: "0 10px 30px -10px rgba(47,71,40,0.35)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out both",
        "fade-up": "fadeUp 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "scale-in": "scaleIn 0.25s cubic-bezier(0.22,1,0.36,1) both",
        "slide-up": "slideUp 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "slide-down": "slideDown 0.25s cubic-bezier(0.22,1,0.36,1) both",
        "sheet-up": "sheetUp 0.35s cubic-bezier(0.22,1,0.36,1) both",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 9s ease-in-out infinite",
        shimmer: "shimmer 1.6s linear infinite",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 12s linear infinite",
        pop: "pop 0.35s cubic-bezier(0.34,1.56,0.64,1) both",
        "grow-x": "growX 0.7s cubic-bezier(0.22,1,0.36,1) both",
      },
      keyframes: {
        growX: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideUp: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        slideDown: {
          "0%": { transform: "translateY(-8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        sheetUp: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
