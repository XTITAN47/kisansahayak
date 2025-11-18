import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import App from "./App";
import { store } from "./redux/store";
import { ThemeProvider } from "./contexts/ThemeContext";
import "./index.css";
import "./i18n"; // Initialize i18n

ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <ThemeProvider>
      <BrowserRouter>
        <App />
        <ToastContainer 
          position="top-right" 
          autoClose={3000}
          theme="colored"
        />
      </BrowserRouter>
    </ThemeProvider>
  </Provider>
);
