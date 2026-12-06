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
 * Search buy listings with advanced filters.
 */
export const searchBuyListings = async ({
  page = 1, limit = 12, q, category, brand, model,
  minPrice, maxPrice, yearMin, yearMax, fuel, transmission,
  state, city, pinCode, sort
} = {}) => {
  const params = new URLSearchParams({
    page,
    limit,
    ...(q && { q }),
    ...(category && { category }),
    ...(brand && { brand }),
    ...(model && { model }),
    ...(minPrice && { minPrice }),
    ...(maxPrice && { maxPrice }),
    ...(yearMin && { yearMin }),
    ...(yearMax && { yearMax }),
    ...(fuel && { fuel }),
    ...(transmission && { transmission }),
    ...(state && { state }),
    ...(city && { city }),
    ...(pinCode && { pinCode }),
    ...(sort && { sort }),
  });
  
  const response = await api.get(`/search/buy?${params}`);
  return response.data;
};

/**
 * Search rent listings with advanced filters.
 */
export const searchRentListings = async ({
  page = 1, limit = 12, q, category, brand,
  minPrice, maxPrice, rentalPriceUnit,
  state, city, pinCode, sort
} = {}) => {
  const params = new URLSearchParams({
    page,
    limit,
    ...(q && { q }),
    ...(category && { category }),
    ...(brand && { brand }),
    ...(minPrice && { minPrice }),
    ...(maxPrice && { maxPrice }),
    ...(rentalPriceUnit && { rentalPriceUnit }),
    ...(state && { state }),
    ...(city && { city }),
    ...(pinCode && { pinCode }),
    ...(sort && { sort }),
  });
  
  const response = await api.get(`/search/rent?${params}`);
  return response.data;
};

/**
 * Get a single listing by ID.
 */
export const getListingById = async (id) => {
  const response = await api.get(`/public/listings/${id}`);
  return response.data;
};
