import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaUser } from "react-icons/fa";
import { login, clearError } from "../redux/slices/authSlice";
import AuthShell, { FormError, IconInput } from "../components/AuthShell";
import PasswordInput from "../components/PasswordInput";
import GoogleSignInButton, { AuthDivider } from "../components/GoogleSignInButton";
import { Spinner } from "../components/Loader";
import { homeFor } from "../components/navigation";

const LoginPage = () => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) {
      const from = location.state?.from?.pathname;
      navigate(from && from !== "/login" ? from : homeFor(user), { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ emailOrPhone: emailOrPhone.trim(), password }));
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your farm or shop fresh produce."
      footer={
        <>
          New to Krishi Sahayak?{" "}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </>
      }
    >
      <GoogleSignInButton text="signin_with" />
      <AuthDivider />

      <FormError message={error} />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="emailOrPhone" className="label">
            Email or phone number
          </label>
          <IconInput
            id="emailOrPhone"
            name="emailOrPhone"
            icon={<FaUser />}
            autoComplete="username"
            inputMode="email"
            required
            placeholder="you@example.com or 98765 43210"
            value={emailOrPhone}
            onChange={(e) => setEmailOrPhone(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" disabled={loading || !emailOrPhone || !password} className="btn btn-primary btn-lg w-full">
          {loading ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
