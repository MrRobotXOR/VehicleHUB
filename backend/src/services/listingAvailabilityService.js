const Listing = require('../models/Listing');
const RentalRequest = require('../models/RentalRequest');
const mongoose = require('mongoose');

/**
 * Get availability data for a vehicle.
 * Returns occupied ranges and availability window.
 */
const getVehicleAvailability = async (listingId, ownerId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only view availability for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  // Get all ongoing and pending rental requests for this listing
  const occupiedRanges = await RentalRequest.find({
    listing: listingId,
    status: { $in: ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'] },
  }).sort({ startDate: 1 });

  // Get pending owner's bookings (approved/completed)
  const pendingBookings = await RentalRequest.find({
    vehicleOwner: ownerId,
    status: { $in: ['approved', 'completed'] },
  }).sort({ startDate: 1 });

  return {
    listingId: listing._id,
    listingType: listing.listingType,
    paused: listing.status === 'unavailable', // Or add a paused field
    pausedAt: listing.status === 'unavailable' ? new Date() : null,
    pausedReason: listing.rejectionReason, // Reuse rejectionReason for paused reason
    availableFrom: listing.availableFrom,
    availableUntil: listing.availableUntil,
    rentalTerms: listing.rentalTerms,
    occupiedRanges: occupiedRanges.map(r => ({
      id: r._id,
      status: r.status,
      startDate: r.startDate,
      endDate: r.endDate,
      customerName: r.customerName,
    })),
    pendingBookings: pendingBookings.map(b => ({
      id: b._id,
      status: b.status,
      startDate: b.startDate,
      endDate: b.endDate,
      customerName: b.customerName,
    })),
  };
};

/**
 * Block dates for a vehicle.
 * Prevents new bookings during blocked periods.
 * Must not block dates that conflict with accepted bookings.
 */
const blockDates = async (listingId, ownerId, blockedDates) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only block dates for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  // Check if listing is paused
  if (listing.status === 'unavailable') {
    const err = new Error('Cannot block dates for a paused listing');
    err.statusCode = 400;
    throw err;
  }

  // Validate each blocked date range
  for (const blocked of blockedDates) {
    const start = new Date(blocked.startDate || blocked);
    let end;
    if (blocked.endDate) {
      end = new Date(blocked.endDate);
    } else {
      // If only startDate provided, block single day
      end = new Date(blocked.startDate || blocked);
      end.setHours(23, 59, 59, 999);
    }
    end.setHours(23, 59, 59, 999);

    // Check if start is before end
    if (start >= end) {
      const err = new Error(`Invalid date range: start date must be before end date`);
      err.statusCode = 400;
      err.invalidDates = [{ startDate: blocked.startDate, endDate: blocked.endDate }];
      throw err;
    }

    // Check for conflicts with existing bookings
    const conflictingBookings = await RentalRequest.find({
      vehicleOwner: ownerId,
      status: { $in: ['approved', 'completed'] },
      $or: [
        { startDate: { $lte: start }, endDate: { $gt: start } },
        { startDate: { $lt: end }, endDate: { $gte: end } },
        { startDate: { $gte: start }, endDate: { $lte: end } },
      ],
    });

    if (conflictingBookings.length > 0) {
      const err = new Error('Cannot block dates that overlap with existing bookings');
      err.statusCode = 409;
      err.conflictingBookings = conflictingBookings.map(b => ({
        id: b._id,
        startDate: b.startDate,
        endDate: b.endDate,
        customerName: b.customerName,
      }));
      throw err;
    }

    // Check for conflicts with pending requests
    const conflictingRequests = await RentalRequest.find({
      listing: listingId,
      status: { $in: ['accepted_by_owner', 'confirmed'] },
      $or: [
        { startDate: { $lte: start }, endDate: { $gt: start } },
        { startDate: { $lt: end }, endDate: { $gte: end } },
        { startDate: { $gte: start }, endDate: { $lte: end } },
      ],
    });

    if (conflictingRequests.length > 0) {
      const err = new Error('Cannot block dates that overlap with confirmed requests');
      err.statusCode = 409;
      err.conflictingRequests = conflictingRequests.map(r => ({
        id: r._id,
        startDate: r.startDate,
        endDate: r.endDate,
        customerName: r.customerName,
      }));
      throw err;
    }

    // Check availableFrom and availableUntil
    if (listing.availableFrom && start < new Date(listing.availableFrom)) {
      const err = new Error('Blocked dates start before listing availability');
      err.statusCode = 400;
      throw err;
    }

    if (listing.availableUntil && end > new Date(listing.availableUntil)) {
      const err = new Error('Blocked dates end after listing availability');
      err.statusCode = 400;
      throw err;
    }
  }

  // Store blocked dates in the listing (using blockedDates field)
  if (!listing.blockedDates) {
    listing.blockedDates = [];
  }

  // Add new blocked dates (avoid duplicates)
  for (const blocked of blockedDates) {
    const start = new Date(blocked.startDate).toISOString();
    const end = new Date(blocked.endDate).toISOString();

    // Check if this range already exists
    const exists = listing.blockedDates.some(
      bd => new Date(bd.startDate).toISOString() === start &&
            new Date(bd.endDate).toISOString() === end
    );

    if (!exists) {
      listing.blockedDates.push({ startDate: start, endDate: end });
    }
  }

  await listing.save();

  return {
    success: true,
    listingId: listing._id,
    blockedDates: listing.blockedDates,
  };
};

/**
 * Unblock dates for a vehicle.
 */
const unblockDates = async (listingId, ownerId, datesToUnblock) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only unblock dates for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  if (!listing.blockedDates || !Array.isArray(listing.blockedDates)) {
    return {
      success: true,
      listingId: listing._id,
      blockedDates: [],
    };
  }

  // Remove the specified blocked dates
  const blockedDatesToKeep = listing.blockedDates.filter(blocked => {
    const blockedStart = new Date(blocked.startDate).toISOString();
    const blockedEnd = new Date(blocked.endDate).toISOString();

    return !datesToUnblock.some(dateToUnblock => {
      let unblockStart, unblockEnd;
      
      if (typeof dateToUnblock === 'string') {
        // Date string provided - match full day
        const date = new Date(dateToUnblock);
        date.setHours(0, 0, 0, 0);
        unblockStart = date.toISOString();
        date.setHours(23, 59, 59, 999);
        unblockEnd = date.toISOString();
      } else if (dateToUnblock.startDate && dateToUnblock.endDate) {
        // Full object provided
        unblockStart = new Date(dateToUnblock.startDate).toISOString();
        unblockEnd = new Date(dateToUnblock.endDate).toISOString();
      } else {
        // Single date string in object
        const date = new Date(dateToUnblock);
        date.setHours(0, 0, 0, 0);
        unblockStart = date.toISOString();
        date.setHours(23, 59, 59, 999);
        unblockEnd = date.toISOString();
      }
      
      return blockedStart === unblockStart && blockedEnd === unblockEnd;
    });
  });

  listing.blockedDates = blockedDatesToKeep;
  await listing.save();

  return {
    success: true,
    listingId: listing._id,
    blockedDates: listing.blockedDates,
  };
};

/**
 * Check if a date range is available (not blocked or booked).
 */
const checkAvailability = async (listingId, startDate, endDate) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  // Check if listing is paused
  if (listing.status === 'unavailable') {
    return { available: false, reason: 'Listing is currently paused' };
  }

  // Check availableFrom and availableUntil
  if (listing.availableFrom && new Date(startDate) < new Date(listing.availableFrom)) {
    return { available: false, reason: 'Start date is before listing availability' };
  }

  if (listing.availableUntil && new Date(endDate) > new Date(listing.availableUntil)) {
    return { available: false, reason: 'End date exceeds listing availability' };
  }

  // Check blocked dates
  if (listing.blockedDates && listing.blockedDates.length > 0) {
    const checkStart = new Date(startDate);
    const checkEnd = new Date(endDate);
    checkEnd.setHours(23, 59, 59, 999);

    for (const blocked of listing.blockedDates) {
      const blockStart = new Date(blocked.startDate);
      const blockEnd = new Date(blocked.endDate);
      blockEnd.setHours(23, 59, 59, 999);

      // Check if the requested range overlaps with blocked date
      if (checkStart <= blockEnd && checkEnd >= blockStart) {
        return {
          available: false,
          reason: 'Selected dates overlap with blocked dates',
          blockedDates: [{ startDate: blocked.startDate, endDate: blocked.endDate }],
        };
      }
    }
  }

  // Check for overlapping rental requests
  const overlappingRequests = await RentalRequest.find({
    listing: listingId,
    status: { $in: ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'] },
    $or: [
      { startDate: { $lte: startDate }, endDate: { $gt: startDate } },
      { startDate: { $lt: endDate }, endDate: { $gte: endDate } },
      { startDate: { $gte: startDate }, endDate: { $lte: endDate } },
    ],
  });

  if (overlappingRequests.length > 0) {
    return {
      available: false,
      reason: 'Selected dates overlap with existing bookings',
      overlappingRequests: overlappingRequests.map(r => ({
        id: r._id,
        status: r.status,
        startDate: r.startDate,
        endDate: r.endDate,
        customerName: r.customerName,
      })),
    };
  }

  return { available: true };
};

/**
 * Pause a rental listing.
 */
const pauseListing = async (listingId, ownerId, reason = '') => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only pause your own listings');
    err.statusCode = 403;
    throw err;
  }

  if (listing.listingType !== 'rent') {
    const err = new Error('Only rental listings can be paused');
    err.statusCode = 400;
    throw err;
  }

  if (listing.status === 'unavailable') {
    const err = new Error('Listing is already paused');
    err.statusCode = 400;
    throw err;
  }

  // Record pause event
  const pausedAt = new Date();
  const previousStatus = listing.status;

  listing.status = 'unavailable';
  listing.rejectionReason = reason || 'Paused by owner';
  listing.statusHistory = listing.statusHistory || [];
  listing.statusHistory.push({
    status: 'unavailable',
    updatedBy: ownerId,
    updatedAt: pausedAt,
    note: reason || 'Paused by owner',
  });

  await listing.save();

  return {
    success: true,
    listingId: listing._id,
    status: listing.status,
    pausedAt,
    previousStatus,
  };
};

/**
 * Resume a rental listing.
 */
const resumeListing = async (listingId, ownerId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only resume your own listings');
    err.statusCode = 403;
    throw err;
  }

  if (listing.listingType !== 'rent') {
    const err = new Error('Only rental listings can be resumed');
    err.statusCode = 400;
    throw err;
  }

  if (listing.status !== 'unavailable') {
    const err = new Error('Listing is not currently paused');
    err.statusCode = 400;
    throw err;
  }

  // Resume the listing
  const resumedAt = new Date();

  listing.status = 'approved'; // Return to approved status
  listing.statusHistory = listing.statusHistory || [];
  listing.statusHistory.push({
    status: 'approved',
    updatedBy: ownerId,
    updatedAt: resumedAt,
    note: 'Listing resumed by owner',
  });

  await listing.save();

  return {
    success: true,
    listingId: listing._id,
    status: listing.status,
    resumedAt,
  };
};

/**
 * Get owner's paused listings.
 */
const getPausedListings = async (ownerId) => {
  const listings = await Listing.find({
    owner: ownerId,
    listingType: 'rent',
    status: 'unavailable',
  }).sort({ updatedAt: -1 });

  return listings.map(l => ({
    id: l._id,
    brand: l.brand,
    model: l.model,
    variant: l.variant,
    year: l.manufacturingYear,
    category: l.category,
    pausedAt: l.updatedAt,
    pausedReason: l.rejectionReason || 'No reason provided',
  }));
};

module.exports = {
  getVehicleAvailability,
  blockDates,
  unblockDates,
  checkAvailability,
  pauseListing,
  resumeListing,
  getPausedListings,
};
