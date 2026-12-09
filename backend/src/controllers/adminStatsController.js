const mongoose = require('mongoose');
const Listing = require('../models/Listing');
const User = require('../models/User');

/**
 * GET /api/v1/admin/stats
 * Get admin dashboard statistics.
 */
const getStats = async (req, res, next) => {
  try {
    const mongoose = require('mongoose');
    
    // Listing counts by status
    const listingCounts = await Listing.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const listingStats = {
      total:       0,
      approved:    0,
      sold:        0,
      unavailable: 0,
    };

    listingCounts.forEach(({ _id, count }) => {
      if (listingStats[_id] !== undefined) listingStats[_id] = count;
      listingStats.total += count;
    });

    // User counts
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const adminUsers = await User.countDocuments({ role: 'admin' });

    // Recent listings (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentListings = await Listing.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Active (approved) listings count
    const activeListings = await Listing.countDocuments({ status: 'approved' });

    res.status(200).json({
      success: true,
      data: {
        listings: listingStats,
        users: {
          total: totalUsers,
          active: activeUsers,
          admins: adminUsers,
        },
        recentListings,
        activeListings,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
