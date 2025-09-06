import Admin from "../models/Admin.js";

// Get dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 });

    // Signups per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const signupGraph = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date();
      day.setDate(sevenDaysAgo.getDate() + i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const count = await Admin.countDocuments({
        createdAt: { $gte: day, $lt: nextDay },
      });

      signupGraph.push({
        date: day.toLocaleDateString("en-NG", { weekday: "short" }),
        signups: count,
      });
    }

    // Logins per day (last 7 days)
    const loginGraph = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date();
      day.setDate(sevenDaysAgo.getDate() + i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const count = await Admin.countDocuments({
        loginHistory: {
          $elemMatch: {
            timestamp: { $gte: day, $lt: nextDay },
          },
        },
      });

      loginGraph.push({
        date: day.toLocaleDateString("en-NG", { weekday: "short" }),
        logins: count,
      });
    }

    // Recent Users
    const recentUsers = admins.map((admin) => ({
      name: admin.name,
      email: admin.email,
      signupDate: admin.createdAt,
      lastLogin: admin.lastLogin,
      location:
        admin.loginHistory?.[admin.loginHistory.length - 1]?.location || "N/A",
    }));

    res.json({
      signupGraph,
      loginGraph,
      recentUsers,
      totalAdmins: admins.length,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
