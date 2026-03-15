const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
  getUsers,
  updateUserRole
} = require("../controllers/taskController");


// Get users
router.get("/users", protect, adminOnly, getUsers);

// Create Task (Admin Only)
router.post("/", protect, adminOnly, createTask);

// Get All Tasks (Logged In Users)
router.get("/", protect, getTasks);

// Update Task Status
router.put("/:id", protect, updateTaskStatus);

// Delete task
router.delete("/:id",protect,adminOnly,deleteTask)

// change role //
router.put("/users/:id/role", protect, adminOnly, updateUserRole);


module.exports = router;