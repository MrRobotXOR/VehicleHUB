const {
  createListing,
  getDashboardStats,
  getMyListings,
  getMyListingById,
  updateListing,
  deleteListing,
} = require('../services/listingService');

/**
 * POST /api/v1/listings
 * Create a new vehicle listing (authenticated users only).
 */
const create = async (req, res, next) => {
  try {
    const listing = await createListing(
      req.user.id,
      req.body,
      req.files || []
    );
    res.status(201).json({
      success: true,
      message: 'Listing submitted successfully. It will be reviewed by our team before going live.',
      data:    { listing },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/listings/dashboard/stats
 * Dashboard statistics for the authenticated user.
 */
const stats = async (req, res, next) => {
  try {
    const result = await getDashboardStats(req.user.id);
    res.status(200).json({ success: true, data: { stats: result } });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/listings/my
 * Paginated list of the authenticated user's listings.
 */
const myListings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, listingType, q } = req.query;
    const result = await getMyListings(req.user.id, {
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      status,
      listingType,
      q,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/listings/my/:id
 * Get one of the authenticated user's listings by ID.
 */
const myListingById = async (req, res, next) => {
  try {
    const listing = await getMyListingById(req.user.id, req.params.id);
    res.status(200).json({ success: true, data: { listing } });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/listings/my/:id
 * Update an owned listing.
 */
const update = async (req, res, next) => {
  try {
    const listing = await updateListing(
      req.user.id,
      req.params.id,
      req.body,
      req.files || []
    );
    res.status(200).json({
      success: true,
      message: listing.status === 'pending'
        ? 'Listing updated. It has been returned to pending review due to material changes.'
        : 'Listing updated successfully.',
      data: { listing },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/listings/my/:id
 * Delete an owned listing.
 */
const remove = async (req, res, next) => {
  try {
    await deleteListing(req.user.id, req.params.id);
    res.status(200).json({ success: true, message: 'Listing deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { create, stats, myListings, myListingById, update, remove };
