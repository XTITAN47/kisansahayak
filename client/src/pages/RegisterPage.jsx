import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaUser, FaEnvelope, FaPhone, FaChevronDown } from "react-icons/fa";
import { register, clearError } from "../redux/slices/authSlice";
import AuthShell, { FormError, IconInput } from "../components/AuthShell";
import PasswordInput from "../components/PasswordInput";
import RolePicker from "../components/RolePicker";
import LocationDetector from "../components/LocationDetector";
import GoogleSignInButton, { AuthDivider } from "../components/GoogleSignInButton";
import { Spinner } from "../components/Loader";
import { homeFor } from "../components/navigation";

const PHONE_RE = /^\+?\d{10,15}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const validate = (form) => {
  const errors = {};
  if (form.name.trim().length < 2) errors.name = "Please enter your full name";
  if (!EMAIL_RE.test(form.email.trim())) errors.email = "Enter a valid email address";
  if (!PHONE_RE.test(form.phone.replace(/[\s()-]/g, ""))) errors.phone = "Enter a 10-digit mobile number";
  if (form.password.length < 6) errors.password = "Use at least 6 characters";
  if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords do not match";
  return errors;
};

const RegisterPage = () => {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    role: params.get("role") === "buyer" ? "buyer" : "farmer",
    address: { street: "", city: "", state: "", zipCode: "" },
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showAddress, setShowAddress] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated && user) navigate(homeFor(user), { replace: true });
  }, [isAuthenticated, user, navigate]);

  const update = (name, value) => {
    const next = { ...form, [name]: value };
    setForm(next);
    if (touched[name] || errors[name]) setErrors(validate(next));
  };

  const updateAddress = (name, value) => setForm((f) => ({ ...f, address: { ...f.address, [name]: value } }));

  const blur = (name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validate(form));
  };

  const handleLocationDetected = (loc) => {
    setForm((f) => ({
      ...f,
      address: {
        ...f.address,
        city: loc.city || f.address.city,
        state: loc.state || f.address.state,
        zipCode: loc.zipCode || f.address.zipCode,
        coordinates: loc.coordinates,
        locationDetected: loc.locationDetected,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, password: true, confirmPassword: true });
    if (Object.keys(found).length) return;

    dispatch(
      register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        password: form.password,
        role: form.role,
        address: form.address,
      })
    );
  };

  const fieldError = (name) => (touched[name] ? errors[name] : undefined);
  const isFarmer = form.role === "farmer";

  return (
    <AuthShell
      title="Create your account"
      subtitle="Free for farmers and buyers. Takes less than a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="link">
            Sign in
          </Link>
        </>
      }
    >
      <RolePicker value={form.role} onChange={(role) => setForm((f) => ({ ...f, role }))} />

      <div className="mt-5">
        <GoogleSignInButton text="signup_with" role={form.role} />
      </div>
      <AuthDivider label="or sign up with email" />

      <FormError message={error} />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="label">
            Full name
          </label>
          <IconInput
            id="name"
            icon={<FaUser />}
            autoComplete="name"
            placeholder="Ramesh Kumar"
            value={form.name}
            error={fieldError("name")}
            onChange={(e) => update("name", e.target.value)}
            onBlur={() => blur("name")}
          />
          {fieldError("name") && <p className="field-error">{errors.name}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <IconInput
              id="email"
              type="email"
              icon={<FaEnvelope />}
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              error={fieldError("email")}
              onChange={(e) => update("email", e.target.value)}
              onBlur={() => blur("email")}
            />
            {fieldError("email") && <p className="field-error">{errors.email}</p>}
          </div>
          <div>
            <label htmlFor="phone" className="label">
              Mobile number
            </label>
            <IconInput
              id="phone"
              type="tel"
              inputMode="tel"
              icon={<FaPhone className="rotate-90" />}
              autoComplete="tel"
              placeholder="98765 43210"
              value={form.phone}
              error={fieldError("phone")}
              onChange={(e) => update("phone", e.target.value)}
              onBlur={() => blur("phone")}
            />
            {fieldError("phone") && <p className="field-error">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={form.password}
              error={fieldError("password")}
              onChange={(e) => update("password", e.target.value)}
              onBlur={() => blur("password")}
            />
            {fieldError("password") && <p className="field-error">{errors.password}</p>}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="label">
              Confirm password
            </label>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Repeat password"
              value={form.confirmPassword}
              error={fieldError("confirmPassword")}
              onChange={(e) => update("confirmPassword", e.target.value)}
              onBlur={() => blur("confirmPassword")}
            />
            {fieldError("confirmPassword") && <p className="field-error">{errors.confirmPassword}</p>}
          </div>
        </div>

        {/* Address is optional: collapsed by default to keep the form short */}
        <div className="rounded-xl border border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={() => setShowAddress((s) => !s)}
            className="flex min-h-[48px] w-full items-center justify-between px-4 text-left text-sm font-medium text-gray-700 dark:text-gray-300"
            aria-expanded={showAddress}
          >
            <span>
              {isFarmer ? "Farm location" : "Delivery address"}{" "}
              <span className="font-normal text-gray-400">(optional)</span>
            </span>
            <FaChevronDown className={`transition-transform duration-300 ${showAddress ? "rotate-180" : ""}`} />
          </button>
          <div
            className={`grid transition-all duration-300 ease-out ${
              showAddress ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <div className="space-y-3 px-4 pb-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isFarmer ? "Helps buyers know where your produce comes from." : "Used for your orders."} You can
                  change it later in your profile.
                </p>
                <LocationDetector onLocationDetected={handleLocationDetected} />
                <input
                  className="input"
                  placeholder={isFarmer ? "Village / street" : "House no., street"}
                  autoComplete="street-address"
                  value={form.address.street}
                  onChange={(e) => updateAddress("street", e.target.value)}
                  tabIndex={showAddress ? 0 : -1}
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    className="input"
                    placeholder="City / district"
                    autoComplete="address-level2"
                    value={form.address.city}
                    onChange={(e) => updateAddress("city", e.target.value)}
                    tabIndex={showAddress ? 0 : -1}
                  />
                  <input
                    className="input"
                    placeholder="State"
                    autoComplete="address-level1"
                    value={form.address.state}
                    onChange={(e) => updateAddress("state", e.target.value)}
                    tabIndex={showAddress ? 0 : -1}
                  />
                </div>
                <input
                  className="input"
                  placeholder="PIN code"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={form.address.zipCode}
                  onChange={(e) => updateAddress("zipCode", e.target.value.replace(/\D/g, ""))}
                  tabIndex={showAddress ? 0 : -1}
                />
              </div>
            </div>
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
          {loading ? (
            <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" />
          ) : isFarmer ? (
            "Create farmer account"
          ) : (
            "Create buyer account"
          )}
        </button>
      </form>
    </AuthShell>
  );
};

export default RegisterPage;
