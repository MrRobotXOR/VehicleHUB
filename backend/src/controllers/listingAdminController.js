const {
  getAllListings,
  getPendingListings,
  getApprovedListings,
  getListingAdminDetails,
  deleteUserListing,
  markListingAsSold,
  markListingAsUnavailable,
} = require('../services/listingAdminService');

/**
 * GET /api/v1/admin/listings/all
 * Get all listings (any status) for admin view (paginated).
 */
const getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, listingType, category, status } = req.query;
    const result = await getAllListings({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      q,
      listingType,
      category,
      status,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/listings/pending
 * Get all pending listings for admin review (paginated).
 */
const getPending = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, listingType, category } = req.query;
    const result = await getPendingListings({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      q,
      listingType,
      category,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/listings/approved
 * Get all approved listings (paginated).
 */
const getApproved = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, listingType, category } = req.query;
    const result = await getApprovedListings({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      q,
      listingType,
      category,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/listings/:id/approve
 * Approve a pending listing and make it live.
 */
const approve = async (req, res, next) => {
  try {
    const listing = await approveListing(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Listing approved successfully.',
      data:    { listing },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/listings/:id/reject
 * Reject a pending listing with a reason.
 */
const reject = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;
    if (!rejectionReason || rejectionReason.trim() === '') {
      const err = new Error('Rejection reason is required.');
      err.statusCode = 400;
      throw err;
    }
    const listing = await rejectListing(req.params.id, rejectionReason.trim(), req.user.id);
    res.status(200).json({
      success: true,
      message: 'Listing rejected.',
      data:    { listing },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/listings/:id
 * Get full listing details for admin review (includes registrationNumber).
 */
const getById = async (req, res, next) => {
  try {
    const listing = await getListingAdminDetails(req.params.id);
    res.status(200).json({ success: true, data: { listing } });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/admin/listings/:id
 * Delete any listing (admin override). Requires a deletion reason.
 */
const adminDelete = async (req, res, next) => {
  try {
    const { deletionReason } = req.body;
    if (!deletionReason || deletionReason.trim() === '') {
      const err = new Error('Deletion reason is required.');
      err.statusCode = 400;
      throw err;
    }
    await deleteUserListing(req.params.id, req.user.id, deletionReason.trim());
    res.status(200).json({ success: true, message: 'Listing deleted by admin.' });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/listings/:id/mark-sold
 * Mark a sale listing as sold.
 */
const markSold = async (req, res, next) => {
  try {
    const listing = await markListingAsSold(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Listing marked as sold.',
      data:    { listing },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/listings/:id/mark-unavailable
 * Mark a rental listing as unavailable.
 */
const markUnavailable = async (req, res, next) => {
  try {
    const listing = await markListingAsUnavailable(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Listing marked as unavailable.',
      data:    { listing },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAll,
  getPending,
  getApproved,
  getById,
  adminDelete,
  markSold,
  markUnavailable,
};
