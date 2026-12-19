const mongoose = require("mongoose");
const User = require("../models/UserModel");
const FarmerProfile = require("../models/FarmerProfileModel");
const Product = require("../models/ProductModel");
const Sale = require("../models/SaleModel");
const escapeRegex = require("../utils/escapeRegex");
const { toUserPayload } = require("./authController");

// @desc    Get all farmers
// @route   GET /api/users/farmers
// @access  Public
exports.getAllFarmers = async (req, res) => {
  try {
    const { verified, search, sortBy = 'name', order = 'asc' } = req.query;

    // Build filter for farmers
    let userFilter = { role: "farmer" };

    // Add search filter if provided
    if (search) {
      userFilter.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { 'address.city': { $regex: escapeRegex(search), $options: 'i' } },
        { 'address.state': { $regex: escapeRegex(search), $options: 'i' } }
      ];
    }

    // Build sort object
    let sortObject = {};
    if (sortBy === 'name') {
      sortObject.name = order === 'desc' ? -1 : 1;
    } else if (sortBy === 'createdAt') {
      sortObject.createdAt = order === 'desc' ? -1 : 1;
    }

    const farmers = await User.find(userFilter)
      .select("name avatar address.city address.state createdAt")
      .sort(sortObject);

    // Get farmer profiles for each farmer
    const farmersWithProfiles = await Promise.all(
      farmers.map(async (farmer) => {
        const farmerProfile = await FarmerProfile.findOne({ user: farmer._id });
        return {
          ...farmer.toObject(),
          farmerProfile: farmerProfile || null,
        };
      })
    );

    // Apply verification filter after getting profiles
    let filteredFarmers = farmersWithProfiles;
    if (verified !== undefined) {
      const isVerifiedFilter = verified === 'true';

      filteredFarmers = farmersWithProfiles.filter(farmer => {
        const isActuallyVerified = farmer.farmerProfile?.isVerified === true;
        if (isVerifiedFilter) {
          // Show only verified farmers
          return isActuallyVerified;
        } else {
          // Show only unverified farmers
          return !isActuallyVerified;
        }
      });
    }

    // Sort by verification status if requested
    if (sortBy === 'verified') {
      filteredFarmers.sort((a, b) => {
        const aVerified = a.farmerProfile?.isVerified || false;
        const bVerified = b.farmerProfile?.isVerified || false;
        return order === 'desc' ? bVerified - aVerified : aVerified - bVerified;
      });
    }

    res.json({
      success: true,
      count: filteredFarmers.length,
      totalFarmers: farmersWithProfiles.length,
      filters: { verified, search, sortBy, order },
      data: filteredFarmers,
    });
  } catch (error) {
    console.error("Error fetching farmers:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get farmer profile
// @route   GET /api/users/farmers/:id
// @access  Public
exports.getFarmerProfile = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid farmer ID" });
    }

    const farmer = await User.findOne({
      _id: req.params.id,
      role: "farmer",
    }).select("name avatar address.city address.state createdAt");

    if (!farmer) {
      return res
        .status(404)
        .json({ success: false, message: "Farmer not found" });
    }

    const farmerProfile = await FarmerProfile.findOne({ user: req.params.id });

    // Use consistent data structure with getAllFarmers
    res.json({
      success: true,
      data: {
        ...farmer.toObject(),
        farmerProfile: farmerProfile || null,
      },
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get current user's farmer profile
// @route   GET /api/users/farmers/my-profile
// @access  Private (Farmer only)
exports.getMyFarmerProfile = async (req, res) => {
  try {
    const farmerProfile = await FarmerProfile.findOne({ user: req.user._id });

    if (!farmerProfile) {
      return res.json({
        success: true,
        data: null,
      });
    }

    res.json({
      success: true,
      data: farmerProfile,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Create or update farmer profile
// @route   PUT /api/users/farmers/profile
// @access  Private (Farmer only)
exports.updateFarmerProfile = async (req, res) => {
  try {
    const {
      farmName,
      description,
      farmingPractices,
      establishedYear,
      socialMedia,
      farmLocation,
    } = req.body;

    const profileFields = {
      user: req.user._id,
      farmName,
      description,
      farmingPractices,
      establishedYear,
      socialMedia,
      farmLocation,
    };

    let farmerProfile = await FarmerProfile.findOne({ user: req.user._id });

    if (farmerProfile) {
      farmerProfile = await FarmerProfile.findOneAndUpdate(
        { user: req.user._id },
        { $set: profileFields },
        { new: true, runValidators: true }
      );
    } else {
      farmerProfile = await FarmerProfile.create(profileFields);
    }

    res.json({
      success: true,
      data: farmerProfile,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors).map((e) => e.message).join(", ");
      return res.status(400).json({ success: false, message });
    }
    console.error("Error updating farmer profile:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, address } = req.body;

    const user = await User.findById(req.user._id).select("+password +googleId");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (typeof name === "string" && name.trim()) user.name = name.trim();
    if (address && typeof address === "object") {
      user.address = { ...(user.address?.toObject?.() || {}), ...address };
    }

    if (req.body.phone !== undefined) {
      const phone = String(req.body.phone).replace(/[\s()-]/g, "");
      if (!/^\+?\d{10,15}$/.test(phone)) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid phone number (10–15 digits)",
        });
      }
      if (phone !== user.phone && (await User.exists({ phone, _id: { $ne: user._id } }))) {
        return res
          .status(400)
          .json({ success: false, message: "Phone number is already in use" });
      }
      user.phone = phone;
    }

    const updatedUser = await user.save();
    res.json({ success: true, data: toUserPayload(updatedUser) });
  } catch (error) {
    if (error.name === "ValidationError") {
      const message = Object.values(error.errors)[0]?.message || "Invalid data";
      return res.status(400).json({ success: false, message });
    }
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Get all users (admin only)
// @route   GET /api/users
// @access  Private (Admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Delete user (admin only)
// @route   DELETE /api/users/:id
// @access  Private (Admin only)
exports.deleteUser = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    if (req.params.id === req.user._id.toString()) {
      return res
        .status(400)
        .json({ success: false, message: "You cannot delete your own account" });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // Remove the user's dependent data so no orphaned records remain
    await Promise.all([
      Product.deleteMany({ farmer: user._id }),
      Sale.deleteMany({ farmer: user._id }),
      FarmerProfile.deleteMany({ user: user._id }),
    ]);
    await User.findByIdAndDelete(user._id);

    res.json({
      success: true,
      message: "User removed",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

// @desc    Update user preferred language
// @route   PUT /api/users/language
// @access  Private
exports.updatePreferredLanguage = async (req, res) => {
  try {
    const { language } = req.body;

    // Validate language
    const supportedLanguages = ["en", "hi", "bn", "te", "mr", "ta", "gu", "kn", "ml", "pa", "or", "as", "ur"];
    if (!language || !supportedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing language. Supported languages: " + supportedLanguages.join(", ")
      });
    }

    // Update user's preferred language
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { preferredLanguage: language },
      { new: true, runValidators: true }
    ).select("-password");

    res.json({
      success: true,
      message: "Preferred language updated successfully",
      data: {
        preferredLanguage: user.preferredLanguage
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};
