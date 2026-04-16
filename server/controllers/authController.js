const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/generateTokens");
const logActivity = require("../utils/logActivity");

// ─── Register ───
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("User with this email already exists", 400);
  }

  // hash password
  const hashPassword = await bcrypt.hash(password, 10);

  // create user — role is always "user" by default (security: prevents privilege escalation)
  // admin role can only be assigned by an existing admin via /api/tasks/users/:id/role
  const user = await User.create({
    name,
    email,
    password: hashPassword,
    role: "user",
  });

  // log activity
  logActivity({
    actor: { id: user._id, name: user.name, role: user.role },
    action: "user.register",
    message: `${user.name} registered a new account`,
    targetType: "user",
    targetId: user._id,
    targetName: user.name,
    req,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// ─── Login ───
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError("Invalid credentials", 400);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid credentials", 400);
  }

  // generate both tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // store refresh token in DB (so we can revoke it on logout)
  user.refreshTokens.push({ token: refreshToken });

  // keep only the last 5 refresh tokens (cleanup old sessions)
  if (user.refreshTokens.length > 5) {
    user.refreshTokens = user.refreshTokens.slice(-5);
  }
  await user.save();

  // log activity
  logActivity({
    actor: { id: user._id, name: user.name, role: user.role },
    action: "user.login",
    message: `${user.name} logged in`,
    req,
  });

  res.json({
    success: true,
    message: "Login successful",
    data: {
      token: accessToken, // keep key as "token" for backwards compat with frontend
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    },
  });
});

// ─── Refresh Access Token ───
const refreshAccessToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError("Refresh token is required", 401);
  }

  // verify refresh token
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  // find user and check if this refresh token is in their list
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  const tokenExists = user.refreshTokens.some((t) => t.token === refreshToken);
  if (!tokenExists) {
    throw new AppError("Refresh token has been revoked", 401);
  }

  // issue a new access token
  const newAccessToken = generateAccessToken(user);

  res.json({
    success: true,
    message: "Token refreshed",
    data: { token: newAccessToken },
  });
});

// ─── Logout (revoke refresh token) ───
const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    // remove this specific refresh token from user's list
    await User.updateOne(
      { _id: req.user.id },
      { $pull: { refreshTokens: { token: refreshToken } } }
    );
  }

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "user.logout",
    message: `${req.user.name} logged out`,
    req,
  });

  res.json({
    success: true,
    message: "Logged out successfully",
  });
});

// ─── Delete User (admin only) ───
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "user.deleted",
    message: `${req.user.name} deleted user ${user.name}`,
    targetType: "user",
    targetId: user._id,
    targetName: user.name,
    metadata: { email: user.email, role: user.role },
    req,
  });

  res.json({
    success: true,
    message: "User deleted successfully",
  });
});

module.exports = { register, login, refreshAccessToken, logout, deleteUser };
