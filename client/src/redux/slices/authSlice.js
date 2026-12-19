import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosConfig";
import { apiErrorMessage } from "../../utils/format";

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || null;
  } catch {
    return null;
  }
};

const tokenFromStorage = localStorage.getItem("token") || null;
const userFromStorage = readStoredUser();

const persistSession = ({ token, user }) => {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Register with email + password
export const register = createAsyncThunk("auth/register", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.post("/api/auth/register", userData);
    persistSession(data);
    return data;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

// Login with email/phone + password
export const login = createAsyncThunk("auth/login", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.post("/api/auth/login", {
      emailOrPhone: userData.emailOrPhone || userData.email || userData.phone,
      password: userData.password,
    });
    persistSession(data);
    return data;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

// Sign in / sign up with Google.
// Resolves with { needsSignup: true, profile } for brand-new Google users,
// who must then pick a role and phone (call again with { credential, role, phone }).
export const googleLogin = createAsyncThunk("auth/googleLogin", async (payload, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.post("/api/auth/google", payload);
    if (!data.needsSignup) persistSession(data);
    return data;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error, "Google sign-in failed"));
  }
});

// Restore the session on app start
export const loadUser = createAsyncThunk("auth/loadUser", async (_, { rejectWithValue, getState }) => {
  const token = getState().auth.token || localStorage.getItem("token");
  if (!token) return rejectWithValue({ unauthorized: true });
  try {
    const { data } = await axiosInstance.get("/api/auth/me");
    localStorage.setItem("user", JSON.stringify(data.user));
    return data;
  } catch (error) {
    // Only a 401/404 means the session is invalid. A network error or a
    // server hiccup should not log the user out.
    const status = error.response?.status;
    return rejectWithValue({ unauthorized: status === 401 || status === 404 });
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (userData, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.put("/api/users/profile", userData);
    localStorage.setItem("user", JSON.stringify(data.data));
    return data;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

export const changePassword = createAsyncThunk("auth/changePassword", async (body, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.put("/api/auth/password", body);
    localStorage.setItem("user", JSON.stringify(data.user));
    return data;
  } catch (error) {
    return rejectWithValue(apiErrorMessage(error));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  clearSession();
  return null;
});

const initialState = {
  token: tokenFromStorage,
  user: userFromStorage,
  isAuthenticated: Boolean(tokenFromStorage && userFromStorage),
  // true once we know whether the stored session is valid
  initialized: !tokenFromStorage,
  loading: false,
  error: null,
};

const signedIn = (state, { token, user }) => {
  state.loading = false;
  state.isAuthenticated = true;
  state.initialized = true;
  state.token = token;
  state.user = user;
};

const failed = (state, action) => {
  state.loading = false;
  state.error = action.payload;
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUserPreferredLanguage: (state, action) => {
      if (state.user) {
        state.user.preferredLanguage = action.payload;
        localStorage.setItem("user", JSON.stringify(state.user));
      }
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };

    builder
      .addCase(register.pending, pending)
      .addCase(register.fulfilled, (state, action) => {
        signedIn(state, action.payload);
        toast.success(`Welcome to Krishi Sahayak, ${action.payload.user.name.split(" ")[0]}!`);
      })
      .addCase(register.rejected, failed)

      .addCase(login.pending, pending)
      .addCase(login.fulfilled, (state, action) => {
        signedIn(state, action.payload);
        toast.success(`Welcome back, ${action.payload.user.name.split(" ")[0]}!`);
      })
      .addCase(login.rejected, failed)

      .addCase(googleLogin.pending, pending)
      .addCase(googleLogin.fulfilled, (state, action) => {
        if (action.payload.needsSignup) {
          state.loading = false;
          return;
        }
        signedIn(state, action.payload);
        toast.success(`Signed in as ${action.payload.user.name.split(" ")[0]}`);
      })
      .addCase(googleLogin.rejected, failed)

      .addCase(loadUser.fulfilled, (state, action) => {
        state.initialized = true;
        state.isAuthenticated = true;
        state.user = action.payload.user;
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.initialized = true;
        if (action.payload?.unauthorized) {
          state.isAuthenticated = false;
          state.token = null;
          state.user = null;
          clearSession();
        }
      })

      .addCase(updateProfile.pending, pending)
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.data;
        toast.success("Profile updated");
      })
      .addCase(updateProfile.rejected, (state, action) => {
        failed(state, action);
        toast.error(action.payload);
      })

      .addCase(changePassword.pending, pending)
      .addCase(changePassword.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        toast.success("Password updated");
      })
      .addCase(changePassword.rejected, (state, action) => {
        failed(state, action);
        toast.error(action.payload);
      })

      .addCase(logout.fulfilled, (state) => {
        state.token = null;
        state.isAuthenticated = false;
        state.user = null;
        state.initialized = true;
        toast.info("You have been logged out");
      });
  },
});

export const { clearError, setUserPreferredLanguage } = authSlice.actions;

export default authSlice.reducer;
