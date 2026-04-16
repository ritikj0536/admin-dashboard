const Task = require("../models/Task");
const User = require("../models/User");
const { asyncHandler, AppError } = require("../middleware/errorHandler");
const logActivity = require("../utils/logActivity");

// ─── Get all users (admin only) ───
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("name email role");
  res.json({ success: true, data: users });
});

// ─── Create Task (admin only) ───
const createTask = asyncHandler(async (req, res) => {
  const { title, description, assignedTo, priority, dueDate } = req.body;

  // verify assigned user exists
  const assignee = await User.findById(assignedTo);
  if (!assignee) {
    throw new AppError("Assigned user not found", 404);
  }

  const task = await Task.create({
    title,
    description,
    assignedTo,
    priority,
    dueDate,
    createdBy: req.user.id,
  });

  const populatedTask = await Task.findById(task._id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "task.created",
    message: `${req.user.name} created task "${task.title}" and assigned to ${assignee.name}`,
    targetType: "task",
    targetId: task._id,
    targetName: task.title,
    metadata: { priority: task.priority, assignedTo: assignee.name },
    req,
  });

  res.status(201).json({ success: true, data: populatedTask });
});

// ─── Get all tasks ───
// Admin sees all tasks, users see only tasks assigned to them
const getTasks = asyncHandler(async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { assignedTo: req.user.id };

  const tasks = await Task.find(filter)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  res.json({ success: true, data: tasks });
});

// ─── Update Task Status ───
const updateTaskStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const task = await Task.findById(req.params.id);
  if (!task) {
    throw new AppError("Task not found", 404);
  }

  // Only admin or the person it's assigned to can update status
  const isAssignee = String(task.assignedTo) === String(req.user.id);
  if (req.user.role !== "admin" && !isAssignee) {
    throw new AppError("You are not authorized to update this task", 403);
  }

  const oldStatus = task.status;
  task.status = status;
  if (status === "completed") {
    task.completedAt = new Date();
  } else {
    task.completedAt = null;
  }
  await task.save();

  const updatedTask = await Task.findById(task._id)
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "task.status_changed",
    message: `${req.user.name} changed "${task.title}" from ${oldStatus} to ${status}`,
    targetType: "task",
    targetId: task._id,
    targetName: task.title,
    metadata: { from: oldStatus, to: status },
    req,
  });

  res.json({ success: true, data: updatedTask });
});

// ─── Delete Task (admin only) ───
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new AppError("Task not found", 404);
  }

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "task.deleted",
    message: `${req.user.name} deleted task "${task.title}"`,
    targetType: "task",
    targetId: task._id,
    targetName: task.title,
    req,
  });

  res.json({ success: true, message: "Task deleted successfully" });
});

// ─── Update User Role (admin only) ───
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  // prevent admin from demoting themselves (would lock them out)
  if (String(req.params.id) === String(req.user.id)) {
    throw new AppError("You cannot change your own role", 400);
  }

  // fetch user first to get old role for logging
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new AppError("User not found", 404);
  }
  const oldRole = targetUser.role;

  targetUser.role = role;
  await targetUser.save();

  logActivity({
    actor: { id: req.user.id, name: req.user.name, role: req.user.role },
    action: "user.role_changed",
    message: `${req.user.name} ${role === "admin" ? "promoted" : "demoted"} ${targetUser.name} from ${oldRole} to ${role}`,
    targetType: "user",
    targetId: targetUser._id,
    targetName: targetUser.name,
    metadata: { from: oldRole, to: role },
    req,
  });

  res.json({
    success: true,
    data: {
      _id: targetUser._id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
    },
  });
});

module.exports = {
  getUsers,
  createTask,
  getTasks,
  updateTaskStatus,
  deleteTask,
  updateUserRole,
};
