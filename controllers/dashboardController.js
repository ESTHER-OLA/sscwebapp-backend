import Admin from "../models/Admin.js";
import Officer from "../models/Officer.js";
import Event from "../models/Event.js";
import CommunityMember from "../models/CommunityMember.js";
import Quote from "../models/Quote.js";

const TIME_ZONE = "Africa/Lagos";
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const getLagosDateParts = (date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
  };
};

const getDateKey = (date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const getDayLabel = (date) =>
  date.toLocaleDateString("en-NG", {
    weekday: "short",
    timeZone: TIME_ZONE,
  });

export const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const { year, month, day } = getLagosDateParts(now);

    // Start of today in Lagos (UTC+1).
    const todayStart = new Date(
      Date.UTC(year, month - 1, day) - 60 * 60 * 1000
    );

    const tomorrowStart = new Date(
      todayStart.getTime() + DAY_IN_MS
    );

    const sevenDaysAgo = new Date(
      todayStart.getTime() - 6 * DAY_IN_MS
    );

    // Today through the next 30 days.
    const thirtyDaysLater = new Date(
      todayStart.getTime() + 30 * DAY_IN_MS
    );

    // Get Monday's start for the current week.
    const dateOnly = new Date(Date.UTC(year, month - 1, day));
    const dayOfWeek = dateOnly.getUTCDay();
    const daysSinceMonday = (dayOfWeek + 6) % 7;

    const weekStart = new Date(
      todayStart.getTime() - daysSinceMonday * DAY_IN_MS
    );

    const [
      totalOfficers,
      totalAdmins,
      totalUpcomingEvents,
      totalPastEvents,
      totalCommunityMembers,
      pendingApprovals,
      newRegistrations,
      quotesThisWeek,
      admins,
      signupResults,
      loginResults,
    ] = await Promise.all([
      // Officers
      Officer.countDocuments(),

      // Admin accounts
      Admin.countDocuments(),

      // Upcoming events within the next 30 days
      Event.countDocuments({
        date: {
          $gte: todayStart,
          $lt: thirtyDaysLater,
        },
        status: { $ne: "completed" },
      }),

      // Past or completed events
      Event.countDocuments({
        $or: [
          { date: { $lt: todayStart } },
          { status: "completed" },
        ],
      }),

      // Approved community members
      CommunityMember.countDocuments({
        status: "approved",
      }),

      // Members awaiting approval
      CommunityMember.countDocuments({
        status: "pending",
      }),

      // Community members who registered in the last 7 days
      CommunityMember.countDocuments({
        createdAt: {
          $gte: sevenDaysAgo,
          $lt: tomorrowStart,
        },
      }),

      // Quotes created this calendar week (Monday to now)
      Quote.countDocuments({
        createdAt: {
          $gte: weekStart,
          $lte: now,
        },
      }),

      // Latest 10 admin accounts
      Admin.find()
        .select("name email createdAt lastLogin loginHistory")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),

      // Actual admin signups per day
      Admin.aggregate([
        {
          $match: {
            createdAt: {
              $gte: sevenDaysAgo,
              $lt: tomorrowStart,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: TIME_ZONE,
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),

      // Actual login events per day
      Admin.aggregate([
        { $unwind: "$loginHistory" },
        {
          $match: {
            "loginHistory.timestamp": {
              $gte: sevenDaysAgo,
              $lt: tomorrowStart,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$loginHistory.timestamp",
                timezone: TIME_ZONE,
              },
            },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    // Convert graph results into maps for easy lookup.
    const signupMap = new Map(
      signupResults.map((item) => [item._id, item.count])
    );

    const loginMap = new Map(
      loginResults.map((item) => [item._id, item.count])
    );

    const signupGraph = [];
    const loginGraph = [];

    // Always return 7 days, even when there is no activity.
    for (let i = 0; i < 7; i++) {
      const date = new Date(
        sevenDaysAgo.getTime() + i * DAY_IN_MS
      );

      const dateKey = getDateKey(date);
      const dayLabel = getDayLabel(date);

      signupGraph.push({
        date: dayLabel,
        signups: signupMap.get(dateKey) || 0,
      });

      loginGraph.push({
        date: dayLabel,
        logins: loginMap.get(dateKey) || 0,
      });
    }

    const recentUsers = admins.map((admin) => ({
      name: admin.name,
      email: admin.email,
      signupDate: admin.createdAt,
      lastLogin: admin.lastLogin,
      location:
        admin.loginHistory?.[admin.loginHistory.length - 1]?.location ||
        "N/A",
    }));

    res.status(200).json({
      totalOfficers,
      totalAdmins,
      totalUpcomingEvents,
      totalPastEvents,
      totalCommunityMembers,
      pendingApprovals,
      newRegistrations,
      quotesThisWeek,
      signupGraph,
      loginGraph,
      recentUsers,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    res.status(500).json({
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};