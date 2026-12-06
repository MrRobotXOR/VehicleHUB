import api from './api';

/**
 * Create a new rental request.
 */
export const createRentalRequest = async (data) => {
  const response = await api.post('/rental-requests', data);
  return response.data;
};

/**
 * Get customer's rental requests.
 */
export const getCustomerRentalRequests = async (params = {}) => {
  const response = await api.get('/rental-requests/customer', { params });
  return response.data;
};

/**
 * Get owner's rental requests.
 */
export const getOwnerRentalRequests = async (params = {}) => {
  const response = await api.get('/rental-requests/owner', { params });
  return response.data;
};

/**
 * Get owner's upcoming accepted rentals.
 */
export const getOwnerUpcomingRentals = async (params = {}) => {
  const response = await api.get('/rental-requests/owner/upcoming', { params });
  return response.data;
};

/**
 * Get owner's vehicle availability calendar.
 */
export const getVehicleAvailability = async (listingId) => {
  const response = await api.get(`/rental-requests/owner/availability/${listingId}`);
  return response.data;
};

/**
 * Get a single rental request by ID.
 */
export const getRentalRequestById = async (id) => {
  const response = await api.get(`/rental-requests/${id}`);
  return response.data;
};

/**
 * Owner accept a rental request.
 */
export const ownerAcceptRequest = async (id, note = '') => {
  const response = await api.patch(`/rental-requests/${id}/accept`, { note });
  return response.data;
};

/**
 * Owner reject a rental request.
 */
export const ownerRejectRequest = async (id, rejectionReason = '') => {
  const response = await api.patch(`/rental-requests/${id}/reject`, { rejectionReason });
  return response.data;
};

/**
 * Owner request date changes.
 */
export const ownerRequestChanges = async (id, changesRequest) => {
  const response = await api.patch(`/rental-requests/${id}/request-changes`, { changesRequest });
  return response.data;
};

/**
 * Complete a rental request.
 */
export const completeRentalRequest = async (id, note = '') => {
  const response = await api.patch(`/rental-requests/${id}/complete`, { note });
  return response.data;
};

/**
 * Cancel a rental request.
 */
export const cancelRentalRequest = async (id, reason = '', byAdmin = false) => {
  const response = await api.delete(`/rental-requests/${id}/cancel`, {
    data: { reason, byAdmin },
  });
  return response.data;
};

/**
 * Admin - Get all rental requests.
 */
export const adminGetRentalRequests = async (params = {}) => {
  const response = await api.get('/admin/rental-requests', { params });
  return response.data;
};

/**
 * Admin - Start review of request.
 */
export const adminStartReview = async (id) => {
  const response = await api.patch(`/admin/rental-requests/${id}/start-review`);
  return response.data;
};

/**
 * Admin - Send message to owner.
 */
export const adminSendMessageToOwner = async (id, message) => {
  const response = await api.post(`/admin/rental-requests/${id}/message-to-owner`, { message });
  return response.data;
};

/**
 * Admin - Confirm a rental request.
 */
export const adminConfirmRequest = async (id) => {
  const response = await api.patch(`/admin/rental-requests/${id}/confirm`);
  return response.data;
};

/**
 * Admin - Reject a rental request.
 */
export const adminRejectRequest = async (id, rejectionReason = '') => {
  const response = await api.patch(`/admin/rental-requests/${id}/reject`, { rejectionReason });
  return response.data;
};

/**
 * Admin - Check vehicle availability.
 */
export const adminCheckAvailability = async (listingId) => {
  const response = await api.get(`/admin/rental-requests/availability/${listingId}`);
  return response.data;
};