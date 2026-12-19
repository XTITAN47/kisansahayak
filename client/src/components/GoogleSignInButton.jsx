import { useEffect, useRef, useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { googleLogin } from "../redux/slices/authSlice";
import { useTheme } from "../contexts/ThemeContext";

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID);

/**
 * "Continue with Google" (OAuth 2.0 / OpenID Connect via Google Identity Services).
 * Existing users are signed in straight away; new users are sent to
 * /complete-signup to choose farmer/buyer and add a phone number.
 */
const GoogleSignInButton = ({ text = "continue_with", role }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const wrapRef = useRef(null);
  const [width, setWidth] = useState(320);

  // Google's button needs an explicit pixel width; keep it matched to the container
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return undefined;
    const update = () => setWidth(Math.max(200, Math.min(400, Math.floor(node.clientWidth))));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (!googleEnabled) return null;

  const handleSuccess = async ({ credential }) => {
    try {
      const result = await dispatch(googleLogin({ credential })).unwrap();
      if (result.needsSignup) {
        navigate("/complete-signup", { state: { credential, profile: result.profile, role } });
      }
    } catch (message) {
      toast.error(message);
    }
  };

  return (
    <div ref={wrapRef} className="flex w-full justify-center">
      <GoogleLogin
        key={`${theme}-${width}`}
        onSuccess={handleSuccess}
        onError={() => toast.error("Google sign-in was cancelled or failed")}
        text={text}
        shape="pill"
        size="large"
        width={String(width)}
        theme={theme === "dark" ? "filled_black" : "outline"}
        logo_alignment="center"
      />
    </div>
  );
};

/** "or" divider shown between Google and the email form */
export const AuthDivider = ({ label = "or continue with email" }) =>
  googleEnabled ? (
    <div className="relative my-6 flex items-center">
      <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
      <span className="mx-3 text-xs font-medium uppercase tracking-wider text-gray-400">{label}</span>
      <div className="flex-grow border-t border-gray-200 dark:border-gray-700" />
    </div>
  ) : null;

export default GoogleSignInButton;
