/**
 * Promote an existing user to admin.
 *
 * Usage (from the api folder):
 *   npm run make-admin -- someone@example.com
 *
 * Register the account normally through the app first, then run this.
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const User = require("../models/UserModel");

(async () => {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run make-admin -- <email>");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOneAndUpdate(
      { email },
      { role: "admin" },
      { new: true }
    );

    if (!user) {
      console.error(`No user found with email ${email}. Register first, then retry.`);
      process.exitCode = 1;
    } else {
      console.log(`${user.email} is now an admin. Log out and back in to see the admin dashboard.`);
    }
  } catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
