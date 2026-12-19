const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/UserModel");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });

// The single shape of "user" that every auth endpoint returns
const toUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address,
  avatar: user.avatar,
  preferredLanguage: user.preferredLanguage,
  hasPassword: Boolean(user.password),
  googleLinked: Boolean(user.googleId),
  createdAt: user.createdAt,
});

const sendAuth = (res, user, status = 200) =>
  res.status(status).json({
    success: true,
    user: toUserPayload(user),
    token: generateToken(user._id),
  });

const normalizePhone = (phone) => String(phone || "").replace(/[\s()-]/g, "");
const isValidPhone = (phone) => /^\+?\d{10,15}$/.test(phone);

// Turn Mongoose validation / duplicate-key errors into friendly 400s
const handleError = (res, error, fallback = "Server error") => {
  if (error.name === "ValidationError") {
    const message = Object.values(error.errors)[0]?.message || "Invalid data";
    return res.status(400).json({ success: false, message });
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || "field";
    return res
      .status(400)
      .json({ success: false, message: `That ${field} is already in use` });
  }
  console.error(error);
  return res.status(500).json({ success: false, message: fallback });
};

// @desc    Register user with email + password
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, password, address } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = normalizePhone(req.body.phone);

    // Public sign-up may only create farmers or buyers. Admins are created
    // with `npm run make-admin`, never through this endpoint.
    const role = req.body.role === "buyer" ? "buyer" : "farmer";

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }
    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number (10–15 digits)",
      });
    }

    if (await User.exists({ email })) {
      return res
        .status(400)
        .json({ success: false, message: "Email is already in use" });
    }
    if (await User.exists({ phone })) {
      return res
        .status(400)
        .json({ success: false, message: "Phone number is already in use" });
    }

    const user = await User.create({ name, email, password, role, phone, address });
    return sendAuth(res, user, 201);
  } catch (error) {
    return handleError(res, error);
  }
};

// @desc    Login with email/phone + password
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    if (!emailOrPhone || !password || typeof emailOrPhone !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide email/phone and password",
      });
    }

    const identifier = emailOrPhone.trim();
    const query = identifier.includes("@")
      ? { email: identifier.toLowerCase() }
      : { phone: normalizePhone(identifier) };

    const user = await User.findOne(query).select("+password +googleId");

    if (user && !user.password && user.googleId) {
      return res.status(401).json({
        success: false,
        message: "This account uses Google sign-in. Please continue with Google.",
      });
    }

    if (!user || !(await user.matchPassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });
    }

    return sendAuth(res, user);
  } catch (error) {
    return handleError(res, error);
  }
};

// @desc    Sign in / sign up with Google (OAuth 2.0 / OpenID Connect)
// @route   POST /api/auth/google
// @access  Public
//
// The client sends the Google ID token ("credential") from Google Identity
// Services. We verify it with Google, then:
//   - existing user (same Google account or same verified email) -> signed in
//   - new user without role/phone -> { needsSignup: true } so the client can
//     ask for them, then calls this endpoint again with the same credential
//   - new user with role + phone -> account created and signed in
let googleClient;
exports.googleAuth = async (req, res) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(503).json({
        success: false,
        message: "Google sign-in is not configured on the server",
      });
    }

    const { credential } = req.body;
    if (!credential || typeof credential !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Missing Google credential" });
    }

    googleClient = googleClient || new OAuth2Client(clientId);
    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: clientId,
      });
      payload = ticket.getPayload();
    } catch {
      return res.status(401).json({
        success: false,
        message: "Google sign-in failed or expired. Please try again.",
      });
    }

    if (!payload?.email || !payload.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Your Google email address is not verified",
      });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ googleId: payload.sub }).select("+password +googleId");

    if (!user) {
      user = await User.findOne({ email }).select("+password +googleId");
      if (user) {
        if (user.googleId && user.googleId !== payload.sub) {
          return res.status(409).json({
            success: false,
            message: "This email is linked to a different Google account",
          });
        }
        // Google has verified the email, so it is safe to link the accounts
        user.googleId = payload.sub;
        if (!user.avatar && payload.picture) user.avatar = payload.picture;
        await user.save();
      }
    }

    if (user) return sendAuth(res, user);

    // New user: we still need a role and a phone number
    const { role } = req.body;
    const phone = normalizePhone(req.body.phone);
    if (!role || !req.body.phone) {
      return res.json({
        success: true,
        needsSignup: true,
        profile: { name: payload.name, email, avatar: payload.picture },
      });
    }
    if (!["farmer", "buyer"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number (10–15 digits)",
      });
    }
    if (await User.exists({ phone })) {
      return res
        .status(400)
        .json({ success: false, message: "Phone number is already in use" });
    }

    user = await User.create({
      name: payload.name || email.split("@")[0],
      email,
      googleId: payload.sub,
      avatar: payload.picture,
      role,
      phone,
      address: req.body.address,
    });
    return sendAuth(res, user, 201);
  } catch (error) {
    return handleError(res, error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("+password +googleId");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, user: toUserPayload(user) });
  } catch (error) {
    return handleError(res, error);
  }
};

// @desc    Set or change password (also lets Google users add one)
// @route   PUT /api/auth/password
// @access  Private
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters",
      });
    }

    const user = await User.findById(req.user._id).select("+password +googleId");
    if (user.password && !(await user.matchPassword(currentPassword))) {
      return res
        .status(401)
        .json({ success: false, message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();
    return res.json({
      success: true,
      message: "Password updated",
      user: toUserPayload(user),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

exports.toUserPayload = toUserPayload;
