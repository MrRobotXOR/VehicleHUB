const {
  getVehicleAvailability,
  blockDates,
  unblockDates,
  checkAvailability,
  pauseListing,
  resumeListing,
  getPausedListings,
} = require('../services/listingAvailabilityService');

/**
 * Get availability for a vehicle.
 */
const getAvailabilityHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;

    const availability = await getVehicleAvailability(listingId, ownerId);

    res.status(200).json({
      success: true,
      data: availability,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Block dates for a vehicle.
 */
const blockDatesHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;
    const { blockedDates } = req.body;

    if (!blockedDates || !Array.isArray(blockedDates) || blockedDates.length === 0) {
      const err = new Error('blockedDates array is required');
      err.statusCode = 400;
      throw err;
    }

    const result = await blockDates(listingId, ownerId, blockedDates);

    res.status(200).json({
      success: true,
      message: 'Dates blocked successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Unblock dates for a vehicle.
 */
const unblockDatesHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;
    const { datesToUnblock } = req.body;

    if (!datesToUnblock || !Array.isArray(datesToUnblock) || datesToUnblock.length === 0) {
      const err = new Error('datesToUnblock array is required');
      err.statusCode = 400;
      throw err;
    }

    const result = await unblockDates(listingId, ownerId, datesToUnblock);

    res.status(200).json({
      success: true,
      message: 'Dates unblocked successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Check if a date range is available.
 */
const checkAvailabilityHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      const err = new Error('startDate and endDate are required');
      err.statusCode = 400;
      throw err;
    }

    const result = await checkAvailability(listingId, startDate, endDate);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Pause a rental listing.
 */
const pauseListingHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;
    const { reason } = req.body;

    const result = await pauseListing(listingId, ownerId, reason);

    res.status(200).json({
      success: true,
      message: 'Listing paused successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Resume a rental listing.
 */
const resumeListingHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;
    const { listingId } = req.params;

    const result = await resumeListing(listingId, ownerId);

    res.status(200).json({
      success: true,
      message: 'Listing resumed successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get owner's paused listings.
 */
const getPausedListingsHandler = async (req, res, next) => {
  try {
    const { ownerId } = req;

    const pausedListings = await getPausedListings(ownerId);

    res.status(200).json({
      success: true,
      data: { pausedListings },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAvailabilityHandler,
  blockDatesHandler,
  unblockDatesHandler,
  checkAvailabilityHandler,
  pauseListingHandler,
  resumeListingHandler,
  getPausedListingsHandler,
};
