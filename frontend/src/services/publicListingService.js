import api from './api';

/**
 * Get approved sale listings.
 */
export const getSaleListings = async ({ page = 1, limit = 12, category, q, sort } = {}) => {
  const params = new URLSearchParams({
    page,
    limit,
    ...(category && { category }),
    ...(q && { q }),
    ...(sort && { sort }),
  });
  
  const response = await api.get(`/public/listings/sale?${params}`);
  return response.data;
};

/**
 * Get approved rental listings.
 */
export const getRentalListings = async ({ page = 1, limit = 12, category, q, sort } = {}) => {
  const params = new URLSearchParams({
    page,
    limit,
    ...(category && { category }),
    ...(q && { q }),
    ...(sort && { sort }),
  });
  
  const response = await api.get(`/public/listings/rent?${params}`);
  return response.data;
};

/**
 * Get a single listing by ID.
 */
export const getListingById = async (id) => {
  const response = await api.get(`/public/listings/${id}`);
  return response.data;
};
