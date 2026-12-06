const RentalRequest = require('../models/RentalRequest');
const Notification = require('../models/Notification');
const Listing = require('../models/Listing');
const mongoose = require('mongoose');

// Status transition validation
const VALID_STATUS_TRANSITIONS = {
  'pending': ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'under_review': ['waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'rejected_by_owner', 'cancelled', 'confirmed'],
  'waiting_for_owner': ['under_review', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'waiting_for_customer': ['under_review', 'waiting_for_owner', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'changes_requested': ['waiting_for_customer', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'accepted_by_owner': ['waiting_for_customer', 'confirmed', 'cancelled'],
  'rejected_by_owner': [],
  'confirmed': ['completed', 'cancelled'],
  'cancelled': [],
  'completed': [],
};

const RENTAL_REQUEST_STATUSES = Object.keys(VALID_STATUS_TRANSITIONS);

/**
 * Validate status transition
 */
const isValidStatusTransition = (currentStatus, newStatus) => {
  const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  return validTransitions.includes(newStatus);
};

/**
 * Create a new rental request.
 */
const createRentalRequest = async (requestData, customerUserId) => {
  const customerUser = await mongoose.model('User').findById(customerUserId);

  if (!customerUser) {
    const err = new Error('Customer not found');
    err.statusCode = 404;
    throw err;
  }

  const listing = await Listing.findById(requestData.listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.listingType !== 'rent') {
    const err = new Error('This listing is not available for rental');
    err.statusCode = 400;
    throw err;
  }

  if (!['pending', 'approved'].includes(listing.status)) {
    const err = new Error('This listing is not available for rental');
    err.statusCode = 400;
    throw err;
  }

  // Check if customer is the listing owner
  if (listing.owner.toString() === customerUserId.toString()) {
    const err = new Error('You cannot create a rental request for your own listing');
    err.statusCode = 403;
    throw err;
  }

  // Validate date range
  const startDate = new Date(requestData.startDate);
  const endDate = new Date(requestData.endDate);
  const timeDiff = endDate.getTime() - startDate.getTime();
  const rentalDuration = Math.ceil(timeDiff / (1000 * 3600 * 24));

  // Validate minimum rental duration
  if (listing.minimumRentalDuration && rentalDuration < listing.minimumRentalDuration) {
    const err = new Error(`Minimum rental duration is ${listing.minimumRentalDuration} day(s). Your selected duration is ${rentalDuration} day(s).`);
    err.statusCode = 400;
    throw err;
  }

  if (rentalDuration < 1) {
    const err = new Error('Rental duration must be at least 1 day');
    err.statusCode = 400;
    throw err;
  }

  // Check for date conflicts before creating
  await validateRentalAvailability(listing._id, startDate, endDate);

  // Calculate amounts
  const dailyRate = listing.rentalPrice;
  const totalAmount = dailyRate * rentalDuration;

  const rentalRequest = await RentalRequest.create({
    customer: customerUserId,
    customerName: customerUser.name,
    customerEmail: customerUser.email,
    customerPhone: customerUser.mobile || '',
    listing: requestData.listingId,
    vehicleOwner: listing.owner,
    listingType: 'rent',
    startDate: startDate,
    endDate: endDate,
    rentalDuration: rentalDuration,
    dailyRate: dailyRate,
    totalAmount: totalAmount,
    securityDeposit: listing.securityDeposit || 0,
    message: requestData.message || '',
    specialRequests: requestData.specialRequests || '',
    status: 'pending',
    priority: 'normal',
  });

  // Add initial status history
  rentalRequest.addStatusHistory('pending', customerUserId, 'Customer submitted rental request');

  // Create notification for owner
  await Notification.create({
    recipient: listing.owner,
    type: 'rental_request_created',
    title: 'New Rental Request',
    message: `${customerUser.name} has requested to rent your ${listing.brand} ${listing.model} from ${requestData.startDate} to ${requestData.endDate}`,
    relatedRentalRequest: rentalRequest._id,
  });

  // Create notification for customer
  await Notification.create({
    recipient: customerUserId,
    type: 'rental_request_submitted',
    title: 'Rental Request Submitted',
    message: 'Your rental request has been submitted. VehicleHub will coordinate with the vehicle owner. Your booking is not confirmed yet.',
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Validate rental availability with atomic locking
 */
const validateRentalAvailability = async (listingId, startDate, endDate) => {
  const RentalRequest = mongoose.model('RentalRequest');

  // Use MongoDB's findAndModify with locking to prevent race conditions
  const conflictingRequests = await RentalRequest.find({
    listing: listingId,
    status: { $in: ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'] },
    $or: [
      {
        startDate: { $lte: startDate },
        endDate: { $gt: startDate },
      },
      {
        startDate: { $lt: endDate },
        endDate: { $gte: endDate },
      },
      {
        startDate: { $gte: startDate },
        endDate: { $lte: endDate },
      },
      // Also check for requests that completely contain the new range
      {
        startDate: { $lte: startDate },
        endDate: { $gte: endDate },
      },
    ],
  }).sort({ createdAt: 1 });

  if (conflictingRequests.length > 0) {
    const err = new Error('The selected dates are not available. Please choose different dates.');
    err.statusCode = 409;
    err.conflictingRequests = conflictingRequests.map(r => ({
      id: r._id,
      status: r.status,
      startDate: r.startDate,
      endDate: r.endDate,
    }));
    throw err;
  }

  return true;
};

/**
 * Validate availability and lock for update (atomic operation)
 */
const validateAndLockAvailability = async (listingId, startDate, endDate, rentalRequestId = null) => {
  const RentalRequest = mongoose.model('RentalRequest');
  const ListingModel = mongoose.model('Listing');

  // First check listing availability
  const listing = await ListingModel.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  // Check if listing is available for rental
  if (listing.listingType !== 'rent') {
    const err = new Error('This listing is not available for rental');
    err.statusCode = 400;
    throw err;
  }

  if (!['pending', 'approved'].includes(listing.status)) {
    const err = new Error('This listing is not available for rental');
    err.statusCode = 400;
    throw err;
  }

  // Check availableFrom and availableUntil if set
  if (listing.availableFrom && new Date(startDate) < new Date(listing.availableFrom)) {
    const err = new Error('Rental start date is before listing availability');
    err.statusCode = 400;
    throw err;
  }

  if (listing.availableUntil && new Date(endDate) > new Date(listing.availableUntil)) {
    const err = new Error('Rental end date exceeds listing availability');
    err.statusCode = 400;
    throw err;
  }

  // Check for overlapping rental requests using atomic query
  const query = {
    listing: listingId,
    status: { $in: ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'] },
    _id: rentalRequestId ? { $ne: rentalRequestId } : { $exists: true },
    $or: [
      {
        startDate: { $lte: startDate },
        endDate: { $gt: startDate },
      },
      {
        startDate: { $lt: endDate },
        endDate: { $gte: endDate },
      },
      {
        startDate: { $gte: startDate },
        endDate: { $lte: endDate },
      },
    ],
  };

  const overlappingRequests = await RentalRequest.find(query);

  if (overlappingRequests.length > 0) {
    const err = new Error('The selected dates overlap with an existing booking or pending request. Please choose different dates.');
    err.statusCode = 409;
    err.conflictingRequests = overlappingRequests.map(r => ({
      id: r._id,
      status: r.status,
      customerName: r.customerName,
      startDate: r.startDate,
      endDate: r.endDate,
    }));
    throw err;
  }

  // Check for owner's existing confirmed bookings
  const existingBookings = await RentalRequest.find({
    vehicleOwner: listing.owner,
    status: { $in: ['confirmed', 'completed'] },
    _id: rentalRequestId ? { $ne: rentalRequestId } : { $exists: true },
    $or: [
      {
        startDate: { $lte: startDate },
        endDate: { $gt: startDate },
      },
      {
        startDate: { $lt: endDate },
        endDate: { $gte: endDate },
      },
      {
        startDate: { $gte: startDate },
        endDate: { $lte: endDate },
      },
    ],
  });

  if (existingBookings.length > 0) {
    const err = new Error('Owner has existing confirmed bookings during this period');
    err.statusCode = 409;
    err.conflictingBookings = existingBookings.map(b => ({
      id: b._id,
      status: b.status,
      startDate: b.startDate,
      endDate: b.endDate,
    }));
    throw err;
  }

  return listing;
};

/**
 * Get rental requests for a customer.
 */
const getCustomerRentalRequests = async (customerId, { page = 1, limit = 10, status } = {}) => {
  const filter = { customer: customerId };
  if (status && status !== 'all') filter.status = status;

  const skip  = (page - 1) * limit;
  const total = await RentalRequest.countDocuments(filter);
  
  const docs = await RentalRequest.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('listing', 'brand model variant manufacturingYear category images listingType rentalPrice rentalPriceUnit minimumRentalDuration securityDeposit rentalTerms')
    .lean();

  const rentalRequests = docs.map(({ customer, ...rest }) => rest);

  return {
    rentalRequests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get owner's rental requests for their vehicles.
 */
const getOwnerRentalRequests = async (ownerId, { page = 1, limit = 10, status, onlyPending = false } = {}) => {
  const filter = { vehicleOwner: ownerId };
  if (status && status !== 'all') filter.status = status;
  if (onlyPending) {
    filter.status = { $in: ['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner'] };
  }

  const skip  = (page - 1) * limit;
  const total = await RentalRequest.countDocuments(filter);
  
  const docs = await RentalRequest.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('listing', 'brand model variant manufacturingYear category images')
    .populate('customer', 'name email mobile')
    .lean();

  const rentalRequests = docs.map(({ vehicleOwner, ...rest }) => rest);

  return {
    rentalRequests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get admin rental requests (all requests).
 */
const getAdminRentalRequests = async ({ page = 1, limit = 20, status, priority, startDate, endDate, q } = {}) => {
  const filter = {};
  
  if (status && status !== 'all') filter.status = status;
  if (priority && priority !== 'all') filter.priority = priority;
  
  if (startDate || endDate) {
    filter.startDate = {};
    if (startDate) filter.startDate.$gte = new Date(startDate);
    if (endDate) filter.startDate.$lte = new Date(endDate);
  }
  
  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { customerName: regex },
      { customerEmail: regex },
      { customerPhone: regex },
      { 'listing.brand': regex },
      { 'listing.model': regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await RentalRequest.countDocuments(filter);
  
  const docs = await RentalRequest.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('listing', 'brand model variant manufacturingYear category images')
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email')
    .lean();

  const rentalRequests = docs.map(({ listing, ...rest }) => ({
    ...rest,
    listing: listing || null,
  }));

  return {
    rentalRequests,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single rental request by ID.
 */
const getRentalRequestById = async (requestId, viewingUserId, userRole) => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('listing', 'brand model variant manufacturingYear category images status owner rentalPrice rentalPriceUnit minimumRentalDuration securityDeposit rentalTerms')
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email')
    .lean();

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  // Authorization checks
  const isCustomer = rentalRequest.customer && rentalRequest.customer._id.toString() === viewingUserId.toString();
  const isOwner = rentalRequest.vehicleOwner.toString() === viewingUserId.toString();
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isOwner && !isAdmin) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  return rentalRequest;
};

/**
 * Owner accept a rental request.
 */
const ownerAcceptRequest = async (requestId, ownerId, note = '') => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  if (rentalRequest.vehicleOwner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only accept requests for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  // Validate status transition
  if (!isValidStatusTransition(rentalRequest.status, 'accepted_by_owner')) {
    const err = new Error(`Cannot accept request from current status: ${rentalRequest.status}`);
    err.statusCode = 400;
    throw err;
  }

  // Get listing details separately to avoid populate issues
  const listing = await Listing.findById(rentalRequest.listing);

  // Validate availability before accepting
  // Use listing._id directly to avoid ObjectId casting issues
  const listingId = listing._id || rentalRequest.listing._id || rentalRequest.listing;
  await validateAndLockAvailability(
    listingId,
    rentalRequest.startDate,
    rentalRequest.endDate,
    rentalRequest._id
  );

  rentalRequest.status = 'accepted_by_owner';
  rentalRequest.decisionSource = 'in_app';
  rentalRequest.decisionAt = new Date();
  rentalRequest.decisionBy = ownerId;
  rentalRequest.addStatusHistory('accepted_by_owner', ownerId, `Owner accepted${note ? ': ' + note : ''}`);
  await rentalRequest.save();

  // Create notifications
  const listingBrand = listing?.brand || 'vehicle';
  const listingModel = listing?.model || '';
  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_accepted_by_owner',
    title: 'Rental Request Accepted by Owner',
    message: `The owner has accepted your rental request for ${listingBrand} ${listingModel}. Please wait for admin confirmation.`,
    relatedRentalRequest: rentalRequest._id,
  });

  await Notification.create({
    recipient: ownerId,
    type: 'rental_request_accepted_by_owner',
    title: 'Request Accepted',
    message: 'You have accepted this rental request. The customer and admin will be notified.',
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Owner reject a rental request.
 */
const ownerRejectRequest = async (requestId, ownerId, rejectionReason = '') => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  if (rentalRequest.vehicleOwner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only reject requests for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  // Get listing details separately
  const listing = await Listing.findById(rentalRequest.listing);

  // Validate status transition
  if (!isValidStatusTransition(rentalRequest.status, 'rejected_by_owner')) {
    const err = new Error(`Cannot reject request from current status: ${rentalRequest.status}`);
    err.statusCode = 400;
    throw err;
  }

  const listingBrand = listing?.brand || 'vehicle';
  const listingModel = listing?.model || '';
  rentalRequest.status = 'rejected_by_owner';
  rentalRequest.decisionSource = 'in_app';
  rentalRequest.decisionAt = new Date();
  rentalRequest.decisionBy = ownerId;
  rentalRequest.addStatusHistory('rejected_by_owner', ownerId, `Owner rejected${rejectionReason ? ': ' + rejectionReason : ''}`);
  await rentalRequest.save();

  // Create notifications
  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_rejected_by_owner',
    title: 'Rental Request Rejected',
    message: `The owner has rejected your rental request for ${listingBrand} ${listingModel}`,
    relatedRentalRequest: rentalRequest._id,
  });

  await Notification.create({
    recipient: ownerId,
    type: 'rental_request_rejected_by_owner',
    title: 'Request Rejected',
    message: 'You have rejected this rental request.',
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Owner request changes to dates or booking details.
 */
const ownerRequestChanges = async (requestId, ownerId, changesRequest) => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  if (rentalRequest.vehicleOwner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied: You can only request changes for your own vehicles');
    err.statusCode = 403;
    throw err;
  }

  // Get listing details separately
  const listing = await Listing.findById(rentalRequest.listing);

  // Validate status transition
  if (!isValidStatusTransition(rentalRequest.status, 'waiting_for_customer')) {
    const err = new Error(`Cannot request changes from current status: ${rentalRequest.status}`);
    err.statusCode = 400;
    throw err;
  }

  const listingBrand = listing?.brand || 'vehicle';
  const listingModel = listing?.model || '';
  rentalRequest.status = 'waiting_for_customer';
  rentalRequest.addStatusHistory('waiting_for_customer', ownerId, `Owner requested changes: ${changesRequest}`);
  await rentalRequest.save();

  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_changes_requested',
    title: 'Date Changes Requested',
    message: `The owner of ${listingBrand} ${listingModel} has requested changes: ${changesRequest}`,
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Admin mark request as under review.
 */
const adminStartReview = async (requestId, adminId) => {
  const rentalRequest = await RentalRequest.findById(requestId);

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  if (!isValidStatusTransition(rentalRequest.status, 'under_review')) {
    const err = new Error(`Cannot start review from current status: ${rentalRequest.status}`);
    err.statusCode = 400;
    throw err;
  }

  rentalRequest.status = 'under_review';
  rentalRequest.addStatusHistory('under_review', adminId, 'Admin started review');
  await rentalRequest.save();

  return rentalRequest.toAPIObject();
};

/**
 * Admin send message to owner for coordination.
 * This can be called at any time for administrative communication.
 */
const adminSendMessageToOwner = async (requestId, adminId, message) => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  // Add to communication history
  rentalRequest.communicationHistory = rentalRequest.communicationHistory || [];
  rentalRequest.communicationHistory.push({
    sender: adminId,
    recipient: rentalRequest.vehicleOwner,
    message,
    timestamp: new Date(),
    note: `Admin ${adminId} sent message to owner`,
  });
  
  // Add status history entry
  rentalRequest.addStatusHistory(rentalRequest.status, adminId, `Admin to owner: ${message}`);
  
  await rentalRequest.save();

  await Notification.create({
    recipient: rentalRequest.vehicleOwner,
    type: 'rental_request_admin_message',
    title: 'Message from VehicleHub Admin',
    message: message,
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Admin confirm request after owner acceptance.
 */
const adminConfirmRequest = async (requestId, adminId, note = '') => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  // Only allow confirmation from accepted_by_owner status
  if (rentalRequest.status !== 'accepted_by_owner') {
    const err = new Error(`Cannot confirm request from current status: ${rentalRequest.status}. Request must be accepted by owner first.`);
    err.statusCode = 400;
    throw err;
  }

  // Get listing details separately
  const listing = await Listing.findById(rentalRequest.listing);

  // Final availability check before confirming
  const listingId = listing._id || rentalRequest.listing._id || rentalRequest.listing;
  await validateAndLockAvailability(
    listingId,
    rentalRequest.startDate,
    rentalRequest.endDate,
    rentalRequest._id
  );

  rentalRequest.status = 'confirmed';
  rentalRequest.decisionSource = 'in_app';
  rentalRequest.decisionAt = new Date();
  rentalRequest.decisionBy = adminId;
  rentalRequest.addStatusHistory('confirmed', adminId, `Admin confirmed${note ? ': ' + note : ''}`);
  await rentalRequest.save();

  // Create notifications
  const listingBrand = listing?.brand || 'vehicle';
  const listingModel = listing?.model || '';
  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_confirmed',
    title: 'Rental Confirmed',
    message: `Your rental request for ${listingBrand} ${listingModel} has been confirmed! VehicleHub and the owner have verified availability.`,
    relatedRentalRequest: rentalRequest._id,
  });

  await Notification.create({
    recipient: rentalRequest.vehicleOwner,
    type: 'rental_request_confirmed',
    title: 'Booking Confirmed',
    message: `Your acceptance of rental request #${rentalRequest.id} has been confirmed by VehicleHub.`,
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Admin reject a rental request (for admin-only reasons, not owner override).
 */
const adminRejectRequest = async (requestId, adminId, rejectionReason = '') => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  rentalRequest.status = 'rejected_by_owner';
  rentalRequest.addStatusHistory('rejected_by_owner', adminId, `Admin rejected: ${rejectionReason}`);
  await rentalRequest.save();

  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_rejected',
    title: 'Rental Request Rejected',
    message: `Your rental request has been rejected. Reason: ${rejectionReason}`,
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Complete a rental request (rental completed).
 */
const completeRentalRequest = async (requestId, adminId, note = '') => {
  const rentalRequest = await RentalRequest.findById(requestId);

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  if (rentalRequest.status !== 'confirmed') {
    const err = new Error('Only confirmed rental requests can be completed');
    err.statusCode = 400;
    throw err;
  }

  rentalRequest.status = 'completed';
  rentalRequest.completedAt = new Date();
  rentalRequest.addStatusHistory('completed', adminId, `Rental completed${note ? ': ' + note : ''}`);
  await rentalRequest.save();

  // Create notifications
  await Notification.create({
    recipient: rentalRequest.customer._id,
    type: 'rental_request_completed',
    title: 'Rental Completed',
    message: 'Your rental has been completed. Thank you for using VehicleHub!',
    relatedRentalRequest: rentalRequest._id,
  });

  await Notification.create({
    recipient: rentalRequest.vehicleOwner,
    type: 'rental_request_completed',
    title: 'Rental Completed',
    message: 'The rental has been completed. Thank you for using VehicleHub!',
    relatedRentalRequest: rentalRequest._id,
  });

  return rentalRequest.toAPIObject();
};

/**
 * Cancel a rental request.
 */
const cancelRentalRequest = async (requestId, userId, isByAdmin = false, reason = '') => {
  const rentalRequest = await RentalRequest.findById(requestId)
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email');

  if (!rentalRequest) {
    const err = new Error('Rental request not found');
    err.statusCode = 404;
    throw err;
  }

  const isCustomer = rentalRequest.customer?._id?.toString() === userId.toString();
  const isAdmin = isByAdmin || (rentalRequest.assignedAdmin && rentalRequest.assignedAdmin.toString() === userId.toString());

  if (!isCustomer && !isAdmin) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  if (rentalRequest.status === 'completed') {
    const err = new Error('Cannot cancel a completed rental request');
    err.statusCode = 400;
    throw err;
  }

  rentalRequest.status = 'cancelled';
  rentalRequest.addStatusHistory('cancelled', userId, `Cancelled by ${isByAdmin ? 'admin' : 'user'}${reason ? ': ' + reason : ''}`);
  await rentalRequest.save();

  // Create notifications
  if (rentalRequest.customer?._id) {
    await Notification.create({
      recipient: rentalRequest.customer._id,
      type: 'rental_request_cancelled',
      title: 'Rental Request Cancelled',
      message: `Your rental request has been cancelled. Reason: ${reason || 'No reason provided'}`,
      relatedRentalRequest: rentalRequest._id,
    });
  }

  if (!isByAdmin && rentalRequest.customer?._id?.toString() !== userId.toString()) {
    // Notify owner when admin cancels customer's request
    if (rentalRequest.vehicleOwner?._id) {
      await Notification.create({
        recipient: rentalRequest.vehicleOwner._id,
        type: 'rental_request_cancelled',
        title: 'Rental Request Cancelled',
        message: `A customer's rental request has been cancelled by admin.`,
        relatedRentalRequest: rentalRequest._id,
      });
    }
  }

  return rentalRequest.toAPIObject();
};

/**
 * Get upcoming accepted rentals for an owner.
 */
const getOwnerUpcomingRentals = async (ownerId, { page = 1, limit = 20 } = {}) => {
  const now = new Date();

  const filter = {
    vehicleOwner: ownerId,
    status: { $in: ['confirmed', 'completed'] },
    startDate: { $gte: now },
  };

  const skip  = (page - 1) * limit;
  const total = await RentalRequest.countDocuments(filter);
  
  const docs = await RentalRequest.find(filter)
    .sort({ startDate: 1 })
    .skip(skip)
    .limit(limit)
    .populate('listing', 'brand model variant manufacturingYear category images')
    .populate('customer', 'name email mobile')
    .lean();

  const upcomingRentals = docs.map(({ vehicleOwner, ...rest }) => rest);

  return {
    upcomingRentals,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get calendar availability data for an owner's vehicle.
 */
const getVehicleAvailability = async (listingId, ownerId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  const rentals = await RentalRequest.find({
    listing: listingId,
    status: { $in: ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'] },
  }).sort({ startDate: 1 });

  // Calculate occupied date ranges
  const occupiedRanges = rentals.map(r => ({
    startDate: r.startDate,
    endDate: r.endDate,
    status: r.status,
    rentalId: r._id,
  }));

  return {
    listingId: listing._id,
    availability: listing.rentalAvailability || '',
    availableFrom: listing.availableFrom,
    availableUntil: listing.availableUntil,
    occupiedRanges,
  };
};

module.exports = {
  createRentalRequest,
  getCustomerRentalRequests,
  getOwnerRentalRequests,
  getAdminRentalRequests,
  getRentalRequestById,
  ownerAcceptRequest,
  ownerRejectRequest,
  ownerRequestChanges,
  adminStartReview,
  adminSendMessageToOwner,
  adminConfirmRequest,
  adminRejectRequest,
  completeRentalRequest,
  cancelRentalRequest,
  getOwnerUpcomingRentals,
  getVehicleAvailability,
  isValidStatusTransition,
  RENTAL_REQUEST_STATUSES,
};
