require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
const taskRoutes = require("./routes/taskRoutes");
const protect = require("./middleware/authMiddleware");
const adminOnly = require("./middleware/adminMiddleware");

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Protected route
app.get("/api/protected", protect, (req, res) => {
  res.json({
    message: "You accessed protected route",
    user: req.user,
  });
});

// Admin route
app.get("/api/admin", protect, adminOnly, (req, res) => {
  res.json({ message: "Welcome Admin" });
});

app.get("/", (req, res) => {
  res.send("Admin Dashboard API Running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
