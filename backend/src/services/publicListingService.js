const Listing = require('../models/Listing');

const escapeRegex = (value) => String(value).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Get approved sale listings for public viewing.
 */
const getApprovedSaleListings = async ({ page = 1, limit = 12, category, q, location, sort } = {}) => {
  const filter = {
    status: 'approved',
    listingType: 'sale',
  };

  if (category && category !== 'all') filter.category = category;
  
  const searchConditions = [];
  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    searchConditions.push({ $or: [
      { brand: regex },
      { model: regex },
      { variant: regex },
      { description: regex },
    ] });
  }
  if (location) {
    const regex = new RegExp(escapeRegex(location), 'i');
    searchConditions.push({ $or: [
      { 'location.display': regex },
      { 'location.city': regex },
      { 'location.state': regex },
      { 'location.pinCode': regex },
    ] });
  }
  if (searchConditions.length) filter.$and = searchConditions;

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);
  
  const sortOption = {};
  if (sort === 'price-asc') sortOption.sellingPrice = 1;
  else if (sort === 'price-desc') sortOption.sellingPrice = -1;
  else if (sort === 'year-desc') sortOption.manufacturingYear = -1;
  else sortOption.createdAt = -1;

  const docs = await Listing.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(limit)
    .lean();

  const listings = docs.map(({ registrationNumber, ...rest }) => rest);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get approved rental listings for public viewing.
 */
const getApprovedRentalListings = async ({ page = 1, limit = 12, category, q, location, sort } = {}) => {
  const filter = {
    status: 'approved',
    listingType: 'rent',
  };

  if (category && category !== 'all') filter.category = category;
  
  const searchConditions = [];
  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    searchConditions.push({ $or: [
      { brand: regex },
      { model: regex },
      { variant: regex },
      { description: regex },
    ] });
  }
  if (location) {
    const regex = new RegExp(escapeRegex(location), 'i');
    searchConditions.push({ $or: [
      { 'location.display': regex },
      { 'location.city': regex },
      { 'location.state': regex },
      { 'location.pinCode': regex },
    ] });
  }
  if (searchConditions.length) filter.$and = searchConditions;

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);
  
  const sortOption = {};
  if (sort === 'price-asc') sortOption.rentalPrice = 1;
  else if (sort === 'price-desc') sortOption.rentalPrice = -1;
  else if (sort === 'year-desc') sortOption.manufacturingYear = -1;
  else sortOption.createdAt = -1;

  const docs = await Listing.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(limit)
    .lean();

  const listings = docs.map(({ registrationNumber, ...rest }) => rest);

  return {
    listings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single approved listing by ID (public).
 */
const getPublicListingById = async (listingId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.status !== 'approved') {
    const err = new Error('Listing is not approved for public viewing');
    err.statusCode = 404;
    throw err;
  }

  return listing.toAPIObject();
};

module.exports = {
  getApprovedSaleListings,
  getApprovedRentalListings,
  getPublicListingById,
};
