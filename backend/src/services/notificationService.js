const Notification = require('../models/Notification');

/**
 * Get notifications for a user.
 */
const getNotifications = async (userId, { page = 1, limit = 20, read, type } = {}) => {
  const filter = { recipient: userId };
  if (read !== undefined) filter.read = read === 'true' || read === true;
  if (type && type !== 'all') filter.type = type;

  const skip  = (page - 1) * limit;
  const total = await Notification.countDocuments(filter);
  
  const docs = await Notification.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('relatedEnquiry', '_id status enquiryType')
    .populate('relatedRentalRequest', '_id listing status startDate endDate')
    .lean();

  const notifications = docs.map(({ recipient, ...rest }) => rest);

  return {
    notifications,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Mark notification as read.
 */
const markAsRead = async (notificationId) => {
  const notification = await Notification.findById(notificationId);

  if (!notification) {
    const err = new Error('Notification not found');
    err.statusCode = 404;
    throw err;
  }

  notification.read = true;
  await notification.save();

  return notification.toAPIObject();
};

/**
 * Mark all notifications as read.
 */
const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { recipient: userId, read: false },
    { $set: { read: true } }
  );

  return {
    modifiedCount: result.modifiedCount,
  };
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
