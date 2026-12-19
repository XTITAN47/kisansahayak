import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer, { logout } from "./slices/authSlice";
import productReducer from "./slices/productSlice";
import categoryReducer from "./slices/categorySlice";
import farmerReducer from "./slices/farmerSlice";
import userReducer from "./slices/userSlice";
import aiReducer from "./slices/aiSlice";
import languageReducer from "./slices/languageSlice";
import saleReducer from "./slices/saleSlice";

const appReducer = combineReducers({
  auth: authReducer,
  products: productReducer,
  categories: categoryReducer,
  farmers: farmerReducer,
  users: userReducer,
  ai: aiReducer,
  language: languageReducer,
  sales: saleReducer,
});

// On logout, drop everything that belongs to the previous user so the next
// person to sign in on this device never sees it. Language and categories stay.
const rootReducer = (state, action) => {
  if (action.type === logout.fulfilled.type && state) {
    const { language, categories } = state;
    return appReducer({ language, categories }, action);
  }
  return appReducer(state, action);
};

export const store = configureStore({ reducer: rootReducer });
