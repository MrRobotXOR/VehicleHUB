import api from './api';

/**
 * Get user notifications.
 */
export const getNotifications = async ({ page = 1, limit = 20, read } = {}) => {
  const params = new URLSearchParams({
    page,
    limit,
    ...(read !== undefined && { read }),
  });
  
  const response = await api.get(`/notifications?${params}`);
  return response.data;
};

/**
 * Mark notification as read.
 */
export const markAsRead = async (notificationId) => {
  const response = await api.patch(`/notifications/${notificationId}/read`);
  return response.data;
};

/**
 * Mark all notifications as read.
 */
export const markAllAsRead = async () => {
  const response = await api.patch('/notifications/read-all');
  return response.data;
};
