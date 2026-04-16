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
  updateUserRole,
} = require("../controllers/taskController");

const {
  createTaskValidation,
  updateStatusValidation,
  updateRoleValidation,
  mongoIdValidation,
} = require("../validators/taskValidator");

// All task routes require auth
router.get("/users", protect, adminOnly, getUsers);

router.post("/", protect, adminOnly, createTaskValidation, createTask);
router.get("/", protect, getTasks);
router.put("/:id", protect, updateStatusValidation, updateTaskStatus);
router.delete("/:id", protect, adminOnly, mongoIdValidation, deleteTask);

// User role management
router.put(
  "/users/:id/role",
  protect,
  adminOnly,
  updateRoleValidation,
  updateUserRole
);

module.exports = router;
