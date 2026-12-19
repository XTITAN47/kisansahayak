import axios from "axios";

// Where the API lives.
//  - Development: http://localhost:5000 (or VITE_API_URL if set)
//  - Production: VITE_API_URL, e.g. https://kisansahayak-api.onrender.com
const API_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  (import.meta.env.DEV ? "http://localhost:5000" : "")
).replace(/\/+$/, "");

if (import.meta.env.PROD && !API_URL) {
  console.error("VITE_API_URL is not set: API requests will fail. Set it in your hosting provider's environment variables.");
}

const axiosInstance = axios.create({
  baseURL: API_URL,
  // Free Render instances can take ~50s to wake up after idling
  timeout: 60000,
});

// Wake a sleeping API as soon as the app loads so the first real request is fast
if (import.meta.env.PROD && API_URL) {
  fetch(`${API_URL}/api/health`, { mode: "cors" }).catch(() => {});
}

// Attach the session token to every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const API_BASE_URL = API_URL;
export default axiosInstance;
