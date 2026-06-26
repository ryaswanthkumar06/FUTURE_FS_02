const Lead = require('../models/Lead');
const ActivityLog = require('../models/ActivityLog');
const Notification = require('../models/Notification');
const { getLeadQueryForUser } = require('../utils/roleAccess');

// @desc    Get dashboard metrics & chart data
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res) => {
  try {
    const query = getLeadQueryForUser(req.admin);

    // 1. Basic Status Counts
    const statusCounts = await Lead.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const stats = {
      total: 0,
      new: 0,
      contacted: 0,
      followUp: 0,
      qualified: 0,
      converted: 0,
      lost: 0,
      active: 0,
      won: 0,
      followUpsToday: 0,
      monthlyGrowth: 0,
      weeklyGrowth: 0,
    };

    statusCounts.forEach((item) => {
      const count = item.count;
      stats.total += count;
      if (item._id === 'New') stats.new = count;
      else if (item._id === 'Contacted') stats.contacted = count;
      else if (item._id === 'Follow Up') stats.followUp = count;
      else if (item._id === 'Qualified') stats.qualified = count;
      else if (item._id === 'Converted') stats.converted = count;
      else if (item._id === 'Lost') stats.lost = count;
    });

    stats.active = stats.new + stats.contacted + stats.followUp + stats.qualified;
    stats.won = stats.converted;

    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    stats.followUpsToday = await Lead.countDocuments({ ...query, nextFollowUpDate: { $gte: today, $lt: tomorrow } });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const monthlyGrowth = await Lead.countDocuments({ ...query, createdAt: { $gte: thirtyDaysAgo } });
    const previousMonthlyGrowth = await Lead.countDocuments({ ...query, createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } });
    stats.monthlyGrowth = previousMonthlyGrowth === 0 ? (monthlyGrowth > 0 ? 100 : 0) : Math.round(((monthlyGrowth - previousMonthlyGrowth) / previousMonthlyGrowth) * 100);

    const weeklyGrowth = await Lead.countDocuments({ ...query, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } });
    const previousWeeklyGrowth = await Lead.countDocuments({ ...query, createdAt: { $gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } });
    stats.weeklyGrowth = previousWeeklyGrowth === 0 ? (weeklyGrowth > 0 ? 100 : 0) : Math.round(((weeklyGrowth - previousWeeklyGrowth) / previousWeeklyGrowth) * 100);

    // 2. Conversion Rate
    const conversionRate = stats.total > 0 ? Math.round((stats.converted / stats.total) * 100) : 0;

    // 3. Leads by Source Counts (for chart)
    const sourceCounts = await Lead.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 },
        },
      },
      { $project: { name: '$_id', value: '$count', _id: 0 } }
    ]);

    // 4. Monthly Growth (Leads grouped by Month in the current/previous year)
    // We aggregate creation date. Let's group by YYYY-MM.
    const monthlyGrowthData = await Lead.aggregate([
      { $match: query },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const formattedGrowth = monthlyGrowthData.map((item) => {
      const monthIndex = item._id.month - 1;
      const label = `${months[monthIndex]} ${item._id.year}`;
      return {
        month: label,
        leads: item.count,
      };
    });

    // Ensure we return something nice if empty
    const growthData = formattedGrowth.length > 0 ? formattedGrowth : [{ month: 'None', leads: 0 }];

    // 5. Recent Activity Logs (top 10)
    const recentActivity = await ActivityLog.find(query._id ? { leadId: { $exists: true } } : {})
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('leadId', 'fullName');

    // 6. Format status data for Pie charts
    const statusPieData = statusCounts.map(item => ({
      name: item._id,
      value: item.count
    }));

    const notifications = await Notification.find({ userId: req.admin._id }).sort({ createdAt: -1 }).limit(5);

    res.json({
      summary: {
        totalLeads: stats.total,
        newLeads: stats.new,
        contactedLeads: stats.contacted,
        followUpLeads: stats.followUp,
        qualifiedLeads: stats.qualified,
        convertedLeads: stats.converted,
        lostLeads: stats.lost,
        activeLeads: stats.active,
        wonLeads: stats.won,
        followUpsToday: stats.followUpsToday,
        monthlyGrowth: stats.monthlyGrowth,
        weeklyGrowth: stats.weeklyGrowth,
        conversionRate,
      },
      charts: {
        leadsBySource: sourceCounts,
        leadsByStatus: statusPieData,
        monthlyGrowth: growthData,
      },
      recentActivity,
      notifications,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving dashboard statistics' });
  }
};

module.exports = {
  getDashboardData,
};
