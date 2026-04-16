const express = require("express");
const router = express.Router();
const {
  register,
  login,
  refreshAccessToken,
  logout,
  deleteUser,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const { authLimiter } = require("../middleware/rateLimiter");
const {
  registerValidation,
  loginValidation,
} = require("../validators/authValidator");
const { mongoIdValidation } = require("../validators/taskValidator");

// Public routes with rate limiting + validation
router.post("/register", authLimiter, registerValidation, register);
router.post("/login", authLimiter, loginValidation, login);
router.post("/refresh", refreshAccessToken);

// Protected routes
router.post("/logout", protect, logout);
router.delete(
  "/users/:id",
  protect,
  adminOnly,
  mongoIdValidation,
  deleteUser
);

module.exports = router;
