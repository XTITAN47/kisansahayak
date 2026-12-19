const express = require("express");
const { rateLimit } = require("express-rate-limit");
const {
  register,
  login,
  googleAuth,
  getMe,
  changePassword,
} = require("../controllers/authController");
const { verifyToken } = require("../utils/authMiddleware");

const router = express.Router();

// Slow down brute-force attempts on the sign-in endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please wait a few minutes and try again.",
  },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleAuth);
router.get("/me", verifyToken, getMe);
router.put("/password", verifyToken, authLimiter, changePassword);

module.exports = router;
