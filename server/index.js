require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const connectDB = require("./config/db");
const { apiLimiter } = require("./middleware/rateLimiter");
const { notFound, errorHandler } = require("./middleware/errorHandler");

connectDB();

const app = express();

// ─── Security middleware (order matters) ───
app.use(helmet()); // sets secure HTTP headers (X-Content-Type-Options, etc.)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "10kb" })); // prevent huge JSON payloads

// Apply general rate limiting to all /api routes
app.use("/api", apiLimiter);

// ─── Routes ───
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const activityRoutes = require("./routes/activityRoutes");
const protect = require("./middleware/authMiddleware");
const adminOnly = require("./middleware/adminMiddleware");

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/activities", activityRoutes);

// Health check / protected sample routes
app.get("/api/protected", protect, (req, res) => {
  res.json({
    success: true,
    message: "You accessed protected route",
    data: { user: req.user },
  });
});

app.get("/api/admin", protect, adminOnly, (req, res) => {
  res.json({ success: true, message: "Welcome Admin" });
});

app.get("/", (req, res) => {
  res.send("Admin Dashboard API Running...");
});

// ─── Error handling (MUST be last) ───
app.use(notFound); // 404 handler
app.use(errorHandler); // central error handler

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
