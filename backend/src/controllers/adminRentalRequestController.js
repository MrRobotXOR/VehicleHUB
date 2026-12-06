const {
  getAdminRentalRequests,
  adminStartReview,
  adminSendMessageToOwner,
  adminConfirmRequest,
  adminRejectRequest,
  getVehicleAvailability,
} = require('../services/rentalRequestService');

/**
 * Get admin rental requests (all requests).
 */
const adminRentalRequestsHandler = async (req, res, next) => {
  try {
    const { page, limit, status, priority, startDate, endDate, q } = req.query;

    const result = await getAdminRentalRequests({ page, limit, status, priority, startDate, endDate, q });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin start review of a rental request.
 */
const adminStartReviewHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { id } = req.params;

    const rentalRequest = await adminStartReview(id, adminId);

    res.status(200).json({
      success: true,
      message: 'Request review started',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin send message to owner.
 */
const adminSendMessageToOwnerHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { id } = req.params;
    const { message } = req.body;

    if (!message) {
      const err = new Error('Message is required');
      err.statusCode = 400;
      throw err;
    }

    const rentalRequest = await adminSendMessageToOwner(id, adminId, message);

    res.status(200).json({
      success: true,
      message: 'Message sent to owner',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin confirm a rental request (after owner acceptance).
 */
const adminConfirmRequestHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { id } = req.params;
    const { note } = req.body;

    const rentalRequest = await adminConfirmRequest(id, adminId, note);

    res.status(200).json({
      success: true,
      message: 'Rental request confirmed successfully',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin reject a rental request.
 */
const adminRejectRequestHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const rentalRequest = await adminRejectRequest(id, adminId, rejectionReason);

    res.status(200).json({
      success: true,
      message: 'Rental request rejected by admin successfully',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Admin check vehicle availability.
 */
const adminCheckAvailabilityHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { listingId } = req.params;

    const availability = await getVehicleAvailability(listingId, adminId);

    res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  adminRentalRequestsHandler,
  adminStartReviewHandler,
  adminSendMessageToOwnerHandler,
  adminConfirmRequestHandler,
  adminRejectRequestHandler,
  adminCheckAvailabilityHandler,
};