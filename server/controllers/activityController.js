const Activity = require("../models/Activity");
const { asyncHandler } = require("../middleware/errorHandler");

// ─── Get activities ───
// Admin sees all, regular users see only their own
const getActivities = asyncHandler(async (req, res) => {
  const { limit = 50, action, actorId } = req.query;

  const filter = {};

  // non-admins only see their own activities
  if (req.user.role !== "admin") {
    filter.actor = req.user.id;
  } else if (actorId) {
    // admin can filter by specific user
    filter.actor = actorId;
  }

  // optional filter by action type
  if (action) filter.action = action;

  const activities = await Activity.find(filter)
    .sort({ createdAt: -1 })
    .limit(Math.min(parseInt(limit), 200)); // cap at 200

  res.json({ success: true, data: activities });
});

// ─── Get activity stats (admin only) ───
// Quick summary: total count, today count, action breakdown
const getActivityStats = asyncHandler(async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [total, today, byAction] = await Promise.all([
    Activity.countDocuments(),
    Activity.countDocuments({ createdAt: { $gte: todayStart } }),
    Activity.aggregate([
      { $group: { _id: "$action", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      total,
      today,
      byAction,
    },
  });
});

module.exports = { getActivities, getActivityStats };
