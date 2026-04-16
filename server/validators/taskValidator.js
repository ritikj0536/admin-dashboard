const { body, param } = require("express-validator");
const { validate } = require("./authValidator");

const createTaskValidation = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ max: 100 }).withMessage("Title must be under 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage("Description must be under 500 characters"),
  body("assignedTo")
    .notEmpty().withMessage("assignedTo is required")
    .isMongoId().withMessage("Invalid user ID"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"]).withMessage("Priority must be low, medium, or high"),
  body("dueDate")
    .optional()
    .isISO8601().withMessage("Invalid date format"),
  validate,
];

const updateStatusValidation = [
  param("id").isMongoId().withMessage("Invalid task ID"),
  body("status")
    .notEmpty().withMessage("Status is required")
    .isIn(["pending", "in-progress", "completed"])
    .withMessage("Status must be pending, in-progress, or completed"),
  validate,
];

const updateRoleValidation = [
  param("id").isMongoId().withMessage("Invalid user ID"),
  body("role")
    .notEmpty().withMessage("Role is required")
    .isIn(["user", "admin"]).withMessage("Role must be user or admin"),
  validate,
];

const mongoIdValidation = [
  param("id").isMongoId().withMessage("Invalid ID"),
  validate,
];

module.exports = {
  createTaskValidation,
  updateStatusValidation,
  updateRoleValidation,
  mongoIdValidation,
};
