const Enquiry = require('../models/Enquiry');
const Notification = require('../models/Notification');
const Listing = require('../models/Listing');

/**
 * Create a new enquiry.
 */
const createEnquiry = async (customerData, vehicleId, customerUserId) => {
  const vehicle = await Listing.findById(vehicleId);

  if (!vehicle) {
    const err = new Error('Vehicle not found');
    err.statusCode = 404;
    throw err;
  }

  // Check if listing is available for enquiry
  if (!['pending', 'approved'].includes(vehicle.status)) {
    const err = new Error('This listing is not available for enquiries');
    err.statusCode = 400;
    throw err;
  }

  const enquiry = await Enquiry.create({
    customer: customerUserId || null,
    customerName: customerData.name,
    customerEmail: customerData.email,
    customerPhone: customerData.phone || '',
    preferredContactMethod: customerData.preferredContactMethod || 'email',
    vehicle: vehicleId,
    vehicleOwner: vehicle.owner,
    enquiryType: vehicle.listingType,
    message: customerData.message,
    preferredStartDate: customerData.preferredStartDate || null,
    preferredEndDate: customerData.preferredEndDate || null,
    status: 'new',
    priority: 'normal',
  });

  // Add initial status history
  enquiry.addStatusHistory('new', customerUserId || vehicle.owner, 'Customer submitted enquiry');

  // Create notification for admin
  await Notification.create({
    recipient: vehicle.owner,
    type: 'enquiry_created',
    title: 'New Enquiry Received',
    message: `${customerData.name} has enquired about your ${vehicle.brand} ${vehicle.model}`,
    relatedEnquiry: enquiry._id,
  });

  // If customer is authenticated, notify them
  if (customerUserId) {
    await Notification.create({
      recipient: customerUserId,
      type: 'enquiry_created',
      title: 'Enquiry Submitted',
      message: 'Your enquiry has been received. We will contact you shortly.',
      relatedEnquiry: enquiry._id,
    });
  }

  return enquiry.toAPIObject();
};

/**
 * Get enquiries for a customer.
 */
const getCustomerEnquiries = async (customerId, { page = 1, limit = 10 } = {}) => {
  const skip  = (page - 1) * limit;
  const total = await Enquiry.countDocuments({ customer: customerId });
  
  const docs = await Enquiry.find({ customer: customerId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('vehicle', 'brand model variant manufacturingYear category images')
    .lean();

  const enquiries = docs.map(({ customer, ...rest }) => rest);

  return {
    enquiries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get owner's enquiries about their vehicles.
 */
const getOwnerEnquiries = async (ownerId, { page = 1, limit = 10, status } = {}) => {
  const filter = { vehicleOwner: ownerId };
  if (status && status !== 'all') filter.status = status;

  const skip  = (page - 1) * limit;
  const total = await Enquiry.countDocuments(filter);
  
  const docs = await Enquiry.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('vehicle', 'brand model variant manufacturingYear category images')
    .lean();

  const enquiries = docs.map(({ vehicleOwner, ...rest }) => rest);

  return {
    enquiries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get admin enquiries (all enquiries).
 */
const getAdminEnquiries = async ({ page = 1, limit = 20, status, priority, q } = {}) => {
  const filter = {};
  
  if (status && status !== 'all') filter.status = status;
  if (priority && priority !== 'all') filter.priority = priority;
  
  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { customerName: regex },
      { customerEmail: regex },
      { customerPhone: regex },
      { 'vehicle.brand': regex },
      { 'vehicle.model': regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await Enquiry.countDocuments(filter);
  
  const docs = await Enquiry.find(filter)
    .sort({ lastMessageAt: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('vehicle', 'brand model variant manufacturingYear category images')
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email')
    .lean();

  const enquiries = docs.map(({ vehicle, ...rest }) => ({
    ...rest,
    vehicle: vehicle || null,
  }));

  return {
    enquiries,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single enquiry by ID.
 */
const getEnquiryById = async (enquiryId, viewingUserId, userRole) => {
  const enquiry = await Enquiry.findById(enquiryId)
    .populate('vehicle', 'brand model variant manufacturingYear category images status')
    .populate('customer', 'name email')
    .populate('vehicleOwner', 'name email')
    .lean();

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  // Authorization checks
  const isCustomer = enquiry.customer && enquiry.customer._id.toString() === viewingUserId.toString();
  const isOwner = enquiry.vehicleOwner.toString() === viewingUserId.toString();
  const isAdmin = userRole === 'admin';

  if (!isCustomer && !isOwner && !isAdmin) {
    const err = new Error('Access denied');
    err.statusCode = 403;
    throw err;
  }

  return enquiry;
};

/**
 * Update enquiry status.
 */
const updateStatus = async (enquiryId, newStatus, adminId) => {
  const enquiry = await Enquiry.findById(enquiryId);

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  // Validate status transition
  const VALID_TRANSITIONS = {
    new: ['in_progress', 'waiting_for_owner', 'waiting_for_customer', 'rejected', 'cancelled'],
    in_progress: ['waiting_for_owner', 'waiting_for_customer', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
    waiting_for_owner: ['waiting_for_customer', 'in_progress', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
    waiting_for_customer: ['in_progress', 'waiting_for_owner', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
    interested: ['negotiation', 'completed', 'rejected', 'cancelled'],
    negotiation: ['completed', 'rejected', 'cancelled'],
    completed: [],
    rejected: [],
    cancelled: [],
  };

  const allowedTransitions = VALID_TRANSITIONS[enquiry.status] || [];
  
  if (!allowedTransitions.includes(newStatus)) {
    const err = new Error(`Invalid status transition from ${enquiry.status} to ${newStatus}`);
    err.statusCode = 400;
    throw err;
  }

  // Record status change
  enquiry.addStatusHistory(newStatus, adminId, `Status changed to ${newStatus}`);
  
  // Update last message timestamp
  enquiry.lastMessageAt = new Date();
  
  await enquiry.save();

  // Create notification for relevant parties
  if (enquiry.customer) {
    await Notification.create({
      recipient: enquiry.customer._id,
      type: 'enquiry_status_changed',
      title: 'Enquiry Status Updated',
      message: `Your enquiry status has been updated to ${newStatus.replace('_', ' ')}`,
      relatedEnquiry: enquiry._id,
    });
  }

  // Notify owner if status changed significantly
  if (['completed', 'rejected', 'cancelled'].includes(newStatus)) {
    await Notification.create({
      recipient: enquiry.vehicleOwner,
      type: 'enquiry_status_changed',
      title: 'Enquiry Status Updated',
      message: `Enquiry status has been updated to ${newStatus.replace('_', ' ')}`,
      relatedEnquiry: enquiry._id,
    });
  }

  return enquiry.toAPIObject();
};

/**
 * Update enquiry priority.
 */
const updatePriority = async (enquiryId, priority, adminId) => {
  const enquiry = await Enquiry.findById(enquiryId);

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  enquiry.priority = priority;
  enquiry.lastMessageAt = new Date();
  
  await enquiry.save();

  return enquiry.toAPIObject();
};

/**
 * Assign enquiry to an admin.
 */
const assignToAdmin = async (enquiryId, adminId, currentAdminId) => {
  const enquiry = await Enquiry.findById(enquiryId);

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  const targetAdmin = await mongoose.model('User').findById(adminId);
  
  if (!targetAdmin || targetAdmin.role !== 'admin') {
    const err = new Error('Invalid admin');
    err.statusCode = 400;
    throw err;
  }

  enquiry.assignedAdmin = adminId;
  enquiry.lastMessageAt = new Date();
  
  await enquiry.save();

  return enquiry.toAPIObject();
};

/**
 * Add a message to an enquiry.
 */
const addMessage = async (enquiryId, senderId, recipientType, content, channel) => {
  const enquiry = await Enquiry.findById(enquiryId);

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  enquiry.addMessage(senderId, recipientType, content, channel);
  await enquiry.save();

  // Create notifications if customer-facing or owner-facing
  if (recipientType === 'customer' && enquiry.customer) {
    await Notification.create({
      recipient: enquiry.customer._id,
      type: 'admin_message_to_customer',
      title: 'New Message from VehicleHub',
      message: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
      relatedEnquiry: enquiry._id,
    });
  }

  if (recipientType === 'owner') {
    await Notification.create({
      recipient: enquiry.vehicleOwner,
      type: 'admin_message_to_owner',
      title: 'New Message from VehicleHub',
      message: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
      relatedEnquiry: enquiry._id,
    });
  }

  return enquiry.toAPIObject();
};

/**
 * Add internal note to an enquiry.
 */
const addInternalNote = async (enquiryId, adminId, note) => {
  const enquiry = await Enquiry.findById(enquiryId);

  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }

  enquiry.addMessage(adminId, 'internal', note, 'internal');
  enquiry.lastMessageAt = new Date();
  
  await enquiry.save();

  return enquiry.toAPIObject();
};

/**
 * Get enquiry timeline.
 */
const getTimeline = async (enquiryId, viewingUserId, userRole) => {
  const enquiry = await getEnquiryById(enquiryId, viewingUserId, userRole);

  // Filter messages based on viewer role
  let visibleMessages = [];
  
  if (userRole === 'admin') {
    // Admin sees all messages
    visibleMessages = enquiry.messages;
  } else if (enquiry.customer && enquiry.customer._id.toString() === viewingUserId.toString()) {
    // Customer sees messages marked for them
    visibleMessages = enquiry.messages.filter(m => m.recipientType === 'customer');
  } else if (enquiry.vehicleOwner.toString() === viewingUserId.toString()) {
    // Owner sees messages marked for them (excluding internal notes)
    visibleMessages = enquiry.messages.filter(m => m.recipientType === 'owner');
  }

  return {
    enquiry,
    timeline: {
      messages: visibleMessages,
      statusHistory: enquiry.statusHistory,
    },
  };
};

module.exports = {
  createEnquiry,
  getCustomerEnquiries,
  getOwnerEnquiries,
  getAdminEnquiries,
  getEnquiryById,
  updateStatus,
  updatePriority,
  assignToAdmin,
  addMessage,
  addInternalNote,
  getTimeline,
};
