import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaGoogle, FaShieldAlt, FaUser, FaTractor, FaGlobe, FaSignOutAlt } from "react-icons/fa";
import { toast } from "react-toastify";
import { updateProfile, changePassword, logout } from "../redux/slices/authSlice";
import axiosInstance from "../utils/axiosConfig";
import { apiErrorMessage, formatDate } from "../utils/format";
import Avatar from "../components/ui/Avatar";
import Reveal from "../components/ui/Reveal";
import PasswordInput from "../components/PasswordInput";
import LocationDetector from "../components/LocationDetector";
import LanguageSelector from "../components/LanguageSelector";
import { Spinner } from "../components/Loader";

const PHONE_RE = /^\+?\d{10,15}$/;

const Section = ({ icon, title, description, children, delay = 0 }) => (
  <Reveal delay={delay} className="card p-5 sm:p-6">
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
        {icon}
      </span>
      <div>
        <h2 className="section-title">{title}</h2>
        {description && <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>}
      </div>
    </div>
    {children}
  </Reveal>
);

const SaveButton = ({ busy, children = "Save changes", disabled }) => (
  <button type="submit" disabled={busy || disabled} className="btn btn-primary w-full sm:w-auto">
    {busy ? <Spinner className="h-5 w-5 border-2 border-white/40 border-t-white" /> : children}
  </button>
);

/* ---------------- Personal details ---------------- */
const DetailsForm = ({ user }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: user.name || "",
    phone: user.phone || "",
    street: user.address?.street || "",
    city: user.address?.city || "",
    state: user.address?.state || "",
    zipCode: user.address?.zipCode || "",
  });
  const [extraAddress, setExtraAddress] = useState({});
  const [error, setError] = useState("");

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Please enter your name");
    if (!PHONE_RE.test(form.phone.replace(/[\s()-]/g, ""))) return setError("Enter a valid 10-digit mobile number");
    setError("");
    setBusy(true);
    try {
      await dispatch(
        updateProfile({
          name: form.name,
          phone: form.phone,
          address: {
            street: form.street,
            city: form.city,
            state: form.state,
            zipCode: form.zipCode,
            ...extraAddress,
          },
        })
      ).unwrap();
    } catch {
      /* toast shown by the slice */
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="p-name">
            Full name
          </label>
          <input id="p-name" className="input" value={form.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="p-phone">
            Mobile number
          </label>
          <input
            id="p-phone"
            className="input"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={set("phone")}
            autoComplete="tel"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="p-email">
          Email
        </label>
        <input id="p-email" className="input cursor-not-allowed opacity-70" value={user.email} disabled />
        <p className="field-hint">Email can’t be changed.</p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 pt-2">
        <p className="label mb-0">{user.role === "farmer" ? "Farm location" : "Address"}</p>
        <LocationDetector
          onLocationDetected={(loc) => {
            setForm((f) => ({
              ...f,
              city: loc.city || f.city,
              state: loc.state || f.state,
              zipCode: loc.zipCode || f.zipCode,
            }));
            setExtraAddress({ coordinates: loc.coordinates, locationDetected: loc.locationDetected });
          }}
        />
      </div>
      <input className="input" placeholder="Village / street" value={form.street} onChange={set("street")} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <input className="input" placeholder="City / district" value={form.city} onChange={set("city")} />
        <input className="input" placeholder="State" value={form.state} onChange={set("state")} />
        <input
          className="input col-span-2 sm:col-span-1"
          placeholder="PIN code"
          inputMode="numeric"
          maxLength={6}
          value={form.zipCode}
          onChange={(e) => setForm((f) => ({ ...f, zipCode: e.target.value.replace(/\D/g, "") }))}
        />
      </div>

      {error && <p className="field-error">{error}</p>}
      <div className="flex justify-end pt-2">
        <SaveButton busy={busy} />
      </div>
    </form>
  );
};

/* ---------------- Farm profile (farmers only) ---------------- */
const FarmForm = () => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ farmName: "", description: "", establishedYear: "", farmingPractices: "" });

  useEffect(() => {
    axiosInstance
      .get("/api/users/farmers/my-profile")
      .then(({ data }) => {
        if (data.data) {
          setForm({
            farmName: data.data.farmName || "",
            description: data.data.description || "",
            establishedYear: data.data.establishedYear || "",
            farmingPractices: (data.data.farmingPractices || []).join(", "),
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const set = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await axiosInstance.put("/api/users/farmers/profile", {
        farmName: form.farmName.trim(),
        description: form.description.trim(),
        establishedYear: form.establishedYear ? Number(form.establishedYear) : undefined,
        farmingPractices: form.farmingPractices
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success("Farm profile saved");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="skeleton h-12" />
        <div className="skeleton h-24" />
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="f-name">
            Farm name
          </label>
          <input id="f-name" className="input" required value={form.farmName} onChange={set("farmName")} placeholder="Green Valley Farm" />
        </div>
        <div>
          <label className="label" htmlFor="f-year">
            Established
          </label>
          <input
            id="f-year"
            className="input"
            type="number"
            inputMode="numeric"
            min="1900"
            max={new Date().getFullYear()}
            value={form.establishedYear}
            onChange={set("establishedYear")}
            placeholder="2010"
          />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="f-desc">
          About your farm
        </label>
        <textarea
          id="f-desc"
          className="input"
          rows={4}
          required
          value={form.description}
          onChange={set("description")}
          placeholder="What do you grow, and how?"
        />
      </div>
      <div>
        <label className="label" htmlFor="f-practices">
          Farming practices
        </label>
        <input
          id="f-practices"
          className="input"
          value={form.farmingPractices}
          onChange={set("farmingPractices")}
          placeholder="Organic, drip irrigation, crop rotation"
        />
        <p className="field-hint">Separate with commas.</p>
      </div>
      <div className="flex justify-end">
        <SaveButton busy={busy} disabled={!form.farmName.trim() || !form.description.trim()}>
          Save farm profile
        </SaveButton>
      </div>
    </form>
  );
};

/* ---------------- Security ---------------- */
const SecurityForm = ({ user }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const hasPassword = user.hasPassword !== false;

  const submit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 6) return setError("Use at least 6 characters");
    if (form.newPassword !== form.confirm) return setError("Passwords do not match");
    setError("");
    setBusy(true);
    try {
      await dispatch(
        changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword })
      ).unwrap();
      setForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch {
      /* toast shown by the slice */
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
        <div className="flex items-center gap-3">
          <FaGoogle className="text-lg text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">Google account</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {user.googleLinked ? "Linked: you can sign in with Google" : "Not linked: sign in with Google once to link it"}
            </p>
          </div>
        </div>
        <span className={`badge ${user.googleLinked ? "badge-green" : "badge-gray"}`}>
          {user.googleLinked ? "Linked" : "Off"}
        </span>
      </div>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <input type="text" autoComplete="username" value={user.email} readOnly hidden />
        {hasPassword && (
          <div>
            <label className="label" htmlFor="s-current">
              Current password
            </label>
            <PasswordInput
              id="s-current"
              autoComplete="current-password"
              value={form.currentPassword}
              onChange={(e) => setForm((f) => ({ ...f, currentPassword: e.target.value }))}
            />
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="s-new">
              {hasPassword ? "New password" : "Set a password"}
            </label>
            <PasswordInput
              id="s-new"
              autoComplete="new-password"
              value={form.newPassword}
              onChange={(e) => setForm((f) => ({ ...f, newPassword: e.target.value }))}
            />
          </div>
          <div>
            <label className="label" htmlFor="s-confirm">
              Confirm password
            </label>
            <PasswordInput
              id="s-confirm"
              autoComplete="new-password"
              value={form.confirm}
              onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))}
            />
          </div>
        </div>
        {!hasPassword && (
          <p className="field-hint">Setting a password lets you also sign in with your email or phone number.</p>
        )}
        {error && <p className="field-error">{error}</p>}
        <div className="flex justify-end">
          <SaveButton busy={busy} disabled={!form.newPassword || (hasPassword && !form.currentPassword)}>
            {hasPassword ? "Change password" : "Set password"}
          </SaveButton>
        </div>
      </form>
    </div>
  );
};

/* ---------------- Page ---------------- */
const ROLE_LABEL = { farmer: "Farmer", buyer: "Buyer", admin: "Admin" };

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  if (!user) return null;

  return (
    <div className="page max-w-4xl">
      <div className="card relative mb-6 overflow-hidden p-5 animate-fade-up sm:p-6">
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-r from-green-500 to-green-700 sm:h-24" />
        <div className="relative flex flex-col items-center gap-4 pt-6 text-center sm:flex-row sm:items-end sm:pt-10 sm:text-left">
          <Avatar user={user} size="xl" className="ring-4 ring-white dark:ring-gray-900" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h1>
            <p className="truncate text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="badge badge-green">{ROLE_LABEL[user.role] || user.role}</span>
              {user.googleLinked && (
                <span className="badge badge-blue">
                  <FaGoogle /> Google
                </span>
              )}
              {user.createdAt && <span className="badge badge-gray">Joined {formatDate(user.createdAt)}</span>}
            </div>
          </div>
          <button type="button" onClick={() => dispatch(logout())} className="btn btn-secondary btn-sm md:hidden">
            <FaSignOutAlt /> Log out
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <Section icon={<FaUser />} title="Personal details" description="Shown to buyers and farmers you trade with.">
          <DetailsForm user={user} />
        </Section>

        {user.role === "farmer" && (
          <Section icon={<FaTractor />} title="Farm profile" description="Tell buyers about your farm." delay={60}>
            <FarmForm />
          </Section>
        )}

        <Section icon={<FaGlobe />} title="Language" description="Used for the app and the AI assistant." delay={90}>
          <LanguageSelector isMobile />
        </Section>

        <Section icon={<FaShieldAlt />} title="Sign-in & security" delay={120}>
          <SecurityForm user={user} />
        </Section>
      </div>
    </div>
  );
};

export default ProfilePage;
