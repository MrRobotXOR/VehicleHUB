import api from './api';

/**
 * All listing API calls.
 * Authenticated — the JWT interceptor in api.js handles token attachment.
 */

/** Create a listing. `formData` must be a FormData object (supports file uploads). */
export const createListing = (formData) =>
  api.post('/listings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000, // image uploads can take longer
  });

/** Update an owned listing. */
export const updateListing = (id, formData) =>
  api.put(`/listings/my/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });

/** Get the authenticated user's listings (paginated). */
export const fetchMyListings = (params = {}) =>
  api.get('/listings/my', { params });

/** Get a single owned listing by ID. */
export const fetchMyListingById = (id) =>
  api.get(`/listings/my/${id}`);

/** Delete an owned listing. */
export const deleteListing = (id) =>
  api.delete(`/listings/my/${id}`);

/** Get dashboard statistics for the authenticated user. */
export const fetchDashboardStats = () =>
  api.get('/listings/dashboard/stats');
