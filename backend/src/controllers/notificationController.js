const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../services/notificationService');

/**
 * GET /api/v1/notifications
 * Get user notifications.
 */
const getNotificationsAction = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, read } = req.query;
    const result = await getNotifications(req.user.id, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      read,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/notifications/:id/read
 * Mark notification as read.
 */
const markAsReadAction = async (req, res, next) => {
  try {
    const notification = await markAsRead(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Notification marked as read.',
      data:    { notification },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/notifications/read-all
 * Mark all notifications as read.
 */
const markAllAsReadAction = async (req, res, next) => {
  try {
    const result = await markAllAsRead(req.user.id);
    res.status(200).json({
      success: true,
      message: `${result.modifiedCount} notification(s) marked as read.`,
      data:    result,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotificationsAction,
  markAsReadAction,
  markAllAsReadAction,
};
