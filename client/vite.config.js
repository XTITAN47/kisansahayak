import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  build: {
    target: "es2019",
    rollupOptions: {
      output: {
        // Split rarely-changing vendor code so browsers cache it between deploys
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/recharts|d3-|victory/.test(id)) return "charts";
          if (/i18next/.test(id)) return "i18n";
          if (/react-icons/.test(id)) return "icons";
          if (/react-dom|react-router|scheduler|@remix-run|\/react\//.test(id)) return "react";
          if (/@reduxjs|redux|immer|reselect/.test(id)) return "redux";
          return "vendor";
        },
      },
    },
  },
});
