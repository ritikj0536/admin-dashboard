const Activity = require("../models/Activity");

/**
 * Log an activity to the database.
 * Never throws — if logging fails, the main action should still succeed.
 *
 * @param {Object} opts
 * @param {Object} opts.actor - { id, name, role } of the user performing action
 * @param {String} opts.action - action type (see Activity model enum)
 * @param {String} opts.message - human-readable description
 * @param {String} [opts.targetType] - "user" or "task"
 * @param {String} [opts.targetId]
 * @param {String} [opts.targetName]
 * @param {Object} [opts.metadata]
 * @param {Object} [opts.req] - Express request (to extract IP)
 */
const logActivity = async (opts) => {
  try {
    const {
      actor,
      action,
      message,
      targetType = null,
      targetId = null,
      targetName = null,
      metadata = {},
      req = null,
    } = opts;

    const ip =
      req?.ip ||
      req?.headers?.["x-forwarded-for"] ||
      req?.connection?.remoteAddress ||
      "unknown";

    await Activity.create({
      actor: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      message,
      targetType,
      targetId,
      targetName,
      metadata,
      ip,
    });
  } catch (err) {
    // Don't crash the app if logging fails
    console.error("Activity log failed:", err.message);
  }
};

module.exports = logActivity;
