const {
  createRentalRequest,
  getCustomerRentalRequests,
  getOwnerRentalRequests,
  getRentalRequestById,
  ownerAcceptRequest,
  ownerRejectRequest,
  ownerRequestChanges,
  completeRentalRequest,
  cancelRentalRequest,
  getOwnerUpcomingRentals,
  getVehicleAvailability,
} = require('../services/rentalRequestService');

/**
 * Create a new rental request.
 */
const createRentalRequestHandler = async (req, res, next) => {
  try {
    const { customerId } = req;
    const { listingId, startDate, endDate, message, specialRequests } = req.body;

    if (!listingId || !startDate || !endDate) {
      const err = new Error('listingId, startDate, and endDate are required');
      err.statusCode = 400;
      throw err;
    }

    const requestData = {
      listingId,
      startDate,
      endDate,
      message,
      specialRequests,
    };

    const rentalRequest = await createRentalRequest(requestData, customerId);

    res.status(201).json({
      success: true,
      message: 'Rental request submitted successfully. VehicleHub will coordinate with the vehicle owner.',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get customer's rental requests.
 */
const getCustomerRentalRequestsHandler = async (req, res, next) => {
  try {
    const { customerId } = req;
    const { page, limit, status } = req.query;

    const result = await getCustomerRentalRequests(customerId, { page, limit, status });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get owner's rental requests.
 */
const getOwnerRentalRequestsHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { page, limit, status, onlyPending } = req.query;

    const result = await getOwnerRentalRequests(ownerId, { page, limit, status, onlyPending });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get owner's upcoming accepted rentals.
 */
const getOwnerUpcomingRentalsHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { page, limit } = req.query;

    const result = await getOwnerUpcomingRentals(ownerId, { page, limit });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get vehicle availability calendar data.
 */
const getVehicleAvailabilityHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;

    const result = await getVehicleAvailability(listingId, ownerId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single rental request by ID.
 */
const getRentalRequestByIdHandler = async (req, res, next) => {
  try {
    const { customerId, userRole } = req;
    const { id } = req.params;

    const rentalRequest = await getRentalRequestById(id, customerId, userRole);

    res.status(200).json({
      success: true,
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Owner accept a rental request.
 */
const ownerAcceptRequestHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { id } = req.params;
    const { note } = req.body;

    const rentalRequest = await ownerAcceptRequest(id, ownerId, note);

    res.status(200).json({
      success: true,
      message: 'Rental request accepted by owner. VehicleHub will confirm availability shortly.',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Owner reject a rental request.
 */
const ownerRejectRequestHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { id } = req.params;
    const { rejectionReason } = req.body;

    const rentalRequest = await ownerRejectRequest(id, ownerId, rejectionReason);

    res.status(200).json({
      success: true,
      message: 'Rental request rejected successfully',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Owner request changes to dates.
 */
const ownerRequestChangesHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { id } = req.params;
    const { changesRequest } = req.body;

    if (!changesRequest) {
      const err = new Error('Changes request is required');
      err.statusCode = 400;
      throw err;
    }

    const rentalRequest = await ownerRequestChanges(id, ownerId, changesRequest);

    res.status(200).json({
      success: true,
      message: 'Changes requested from customer',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Complete a rental request.
 */
const completeRentalRequestHandler = async (req, res, next) => {
  try {
    const { adminId } = req;
    const { id } = req.params;
    const { note } = req.body;

    const rentalRequest = await completeRentalRequest(id, adminId, note);

    res.status(200).json({
      success: true,
      message: 'Rental request completed successfully',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Cancel a rental request.
 */
const cancelRentalRequestHandler = async (req, res, next) => {
  try {
    const { customerId, userRole } = req;
    const { id } = req.params;
    const { reason, byAdmin = false } = req.body;

    const rentalRequest = await cancelRentalRequest(id, customerId, userRole === 'admin' || byAdmin, reason);

    res.status(200).json({
      success: true,
      message: 'Rental request cancelled successfully',
      data: rentalRequest,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createRentalRequestHandler,
  getCustomerRentalRequestsHandler,
  getOwnerRentalRequestsHandler,
  getOwnerUpcomingRentalsHandler,
  getVehicleAvailabilityHandler,
  getRentalRequestByIdHandler,
  ownerAcceptRequestHandler,
  ownerRejectRequestHandler,
  ownerRequestChangesHandler,
  completeRentalRequestHandler,
  cancelRentalRequestHandler,
};