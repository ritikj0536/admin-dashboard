const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  getActivities,
  getActivityStats,
} = require("../controllers/activityController");

// Both admin and regular users can access (controller filters by role)
router.get("/", protect, getActivities);

// Stats admin only
router.get("/stats", protect, adminOnly, getActivityStats);

module.exports = router;
