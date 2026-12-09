const {
  getApprovedSaleListings,
  getApprovedRentalListings,
  getPublicListingById,
} = require('../services/publicListingService');

/**
 * GET /api/v1/public/listings/sale
 * Get approved sale listings for public viewing.
 */
const getSaleListings = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, category, q, location, sort } = req.query;
    const result = await getApprovedSaleListings({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      category,
      q,
      location,
      sort,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/public/listings/rent
 * Get approved rental listings for public viewing.
 */
const getRentalListings = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, category, q, location, sort } = req.query;
    const result = await getApprovedRentalListings({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      category,
      q,
      location,
      sort,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/public/listings/:id
 * Get a single approved listing by ID.
 */
const getListingById = async (req, res, next) => {
  try {
    const listing = await getPublicListingById(req.params.id);
    res.status(200).json({ success: true, data: { listing } });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getSaleListings,
  getRentalListings,
  getListingById,
};
