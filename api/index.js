// Load environment variables FIRST, before any other imports
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./db/connection");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const locationRoutes = require("./routes/locationRoutes");
const aiAssistantRoutes = require("./routes/aiAssistantRoutes");
const saleRoutes = require("./routes/saleRoutes");
const purchaseRoutes = require("./routes/purchaseRoutes");

// Fail fast on missing configuration instead of failing on the first request
const REQUIRED_ENV = ["MONGO_URI", "JWT_SECRET"];
const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  if (require.main === module) process.exit(1);
}

// Initialize Cloudinary configuration
const { cloudinary } = require("./utils/cloudinary");
cloudinary();

const app = express();
const isProduction = process.env.NODE_ENV === "production";

// Behind Vercel/Render/NGINX: trust the proxy so rate limiting sees real IPs
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Allowed browser origins: the live site, CLIENT_URLS (comma separated) and
// localhost in dev. An entry may use "*" for one label, e.g.
// https://kisansahayak-*.vercel.app to also allow Vercel preview deployments.
const LIVE_CLIENT_URLS = "https://kisansahayak-olive.vercel.app,https://kisansahayak-*.vercel.app";
const originEntries = `${LIVE_CLIENT_URLS},${process.env.CLIENT_URLS || ""}`
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);
const allowedOrigins = new Set(originEntries.filter((url) => !url.includes("*")));
const originPatterns = originEntries
  .filter((url) => url.includes("*"))
  .map((url) => new RegExp(`^${url.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, "[a-z0-9-]+")}$`, "i"));
const isAllowedOrigin = (origin) =>
  allowedOrigins.has(origin) || originPatterns.some((pattern) => pattern.test(origin));
if (!isProduction) {
  ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://localhost:4173"]
    .forEach((url) => allowedOrigins.add(url));
}

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, callback) {
      // Same-origin / server-to-server requests have no Origin header
      if (!origin || isAllowedOrigin(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => {
  res.send("Krishi Sahayak API is running");
});

// Health check for uptime monitors and deploy checks
app.get("/api/health", async (req, res) => {
  try {
    await connectDB();
    res.json({ success: true, status: "ok", time: new Date().toISOString() });
  } catch {
    res.status(503).json({ success: false, status: "database unavailable" });
  }
});

// Make sure the database is connected before any API route runs.
// The connection is cached, so this is a no-op after the first request.
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/assistant", aiAssistantRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/purchases", purchaseRoutes);

// Unknown API routes return JSON, not an HTML error page
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Invalid JSON body" });
  }
  console.error(err);
  res.status(err.status || 500).json({
    success: false,
    message: isProduction ? "Server error" : err.message || "Server error",
  });
});

// Run a normal server locally; on serverless platforms (Vercel) the app is
// exported and the platform calls it per request.
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((error) => {
      console.error(`Could not connect to MongoDB: ${error.message}`);
      if (isProduction && /localhost|127\.0\.0\.1/.test(process.env.MONGO_URI)) {
        console.error(
          "MONGO_URI points at a local database, which a cloud server cannot reach. " +
            "Set it to a MongoDB Atlas connection string (mongodb+srv://...)."
        );
      }
      process.exit(1);
    });
}

module.exports = app;
