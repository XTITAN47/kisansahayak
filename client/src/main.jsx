import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { GoogleOAuthProvider } from "@react-oauth/google";
import "react-toastify/dist/ReactToastify.css";
import App from "./App";
import { store } from "./redux/store";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { GOOGLE_CLIENT_ID } from "./components/GoogleSignInButton";
import "./index.css";
import "./i18n"; // Initialize i18n

// Toasts follow the light/dark theme and sit at the bottom on phones
const Toasts = () => {
  const { theme } = useTheme();
  const isPhone = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
  return (
    <ToastContainer
      position={isPhone ? "bottom-center" : "top-right"}
      autoClose={3000}
      newestOnTop
      theme={theme === "dark" ? "dark" : "light"}
      toastClassName="!rounded-xl !shadow-lg !font-sans"
    />
  );
};

const Root = () => (
  <Provider store={store}>
    <ThemeProvider>
      <BrowserRouter>
        <App />
        <Toasts />
      </BrowserRouter>
    </ThemeProvider>
  </Provider>
);

ReactDOM.createRoot(document.getElementById("root")).render(
  GOOGLE_CLIENT_ID ? (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Root />
    </GoogleOAuthProvider>
  ) : (
    <Root />
  )
);
