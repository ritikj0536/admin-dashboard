const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    // Who performed the action
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    actorName: { type: String, required: true }, // cached for display even if user deleted
    actorRole: { type: String }, // role at the time of action

    // What action was performed
    action: {
      type: String,
      enum: [
        "user.register",
        "user.login",
        "user.logout",
        "user.role_changed",
        "user.deleted",
        "task.created",
        "task.updated",
        "task.status_changed",
        "task.deleted",
      ],
      required: true,
    },

    // Human-readable message (e.g. "Ritik promoted Vansh to admin")
    message: { type: String, required: true },

    // Optional target entity (user or task affected)
    targetType: { type: String, enum: ["user", "task", null], default: null },
    targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
    targetName: { type: String, default: null },

    // Flexible metadata for action-specific data
    // e.g. { from: "user", to: "admin" } for role changes
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },

    // IP address for security auditing
    ip: { type: String },
  },
  { timestamps: true }
);

// Index for faster queries when fetching recent activities
activitySchema.index({ createdAt: -1 });
activitySchema.index({ actor: 1, createdAt: -1 });

module.exports = mongoose.model("Activity", activitySchema);
