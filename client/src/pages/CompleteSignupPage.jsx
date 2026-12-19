import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaPhone } from "react-icons/fa";
import { googleLogin } from "../redux/slices/authSlice";
import AuthShell, { FormError, IconInput } from "../components/AuthShell";
import RolePicker from "../components/RolePicker";
import Avatar from "../components/ui/Avatar";
import { Spinner } from "../components/Loader";
import { homeFor } from "../components/navigation";

const PHONE_RE = /^\+?\d{10,15}$/;

/**
 * Second step for brand-new Google users: choose farmer/buyer and add a phone.
 * The Google ID token from step one is re-sent so the server can verify it again.
 */
const CompleteSignupPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, isAuthenticated, user } = useSelector((s) => s.auth);

  const [role, setRole] = useState(state?.role === "buyer" ? "buyer" : "farmer");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  if (isAuthenticated && user) return <Navigate to={homeFor(user)} replace />;
  if (!state?.credential) return <Navigate to="/login" replace />;

  const { profile = {} } = state;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!PHONE_RE.test(phone.replace(/[\s()-]/g, ""))) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    try {
      const result = await dispatch(googleLogin({ credential: state.credential, role, phone })).unwrap();
      navigate(homeFor(result.user), { replace: true });
    } catch (message) {
      // Google ID tokens expire after about an hour
      if (/expired|invalid/i.test(message)) {
        setError("Your Google session expired. Please sign in with Google again.");
      } else {
        setError(message);
      }
    }
  };

  return (
    <AuthShell title="One last step" subtitle="Tell us how you'll use Krishi Sahayak.">
      <div className="mb-5 flex items-center gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
        <Avatar user={profile} size="md" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900 dark:text-white">{profile.name}</p>
          <p className="truncate text-sm text-gray-500 dark:text-gray-400">{profile.email}</p>
        </div>
      </div>

      <FormError message={error} />

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <RolePicker value={role} onChange={setRole} />

        <div>
          <label htmlFor="phone" className="label">
            Mobile number
          </label>
          <IconInput
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            icon={<FaPhone className="rotate-90" />}
            placeholder="98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoFocus
          />
          <p className="field-hint">You can also sign in with this number and a password later.</p>
        </div>

        <button type="submit" disabled={loading || !phone} className="btn btn-primary btn-lg w-full">
          {loading ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : "Finish sign up"}
        </button>
        <button type="button" onClick={() => navigate("/login")} className="btn btn-ghost w-full">
          Cancel
        </button>
      </form>
    </AuthShell>
  );
};

export default CompleteSignupPage;
