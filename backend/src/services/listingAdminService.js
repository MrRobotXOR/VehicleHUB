const Listing = require('../models/Listing');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

/**
 * Get all listings (any status) with pagination and filters.
 */
const getAllListings = async ({ page = 1, limit = 10, q, listingType, category, status } = {}) => {
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (listingType && listingType !== 'all') filter.listingType = listingType;
  if (category && category !== 'all') filter.category = category;

  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { brand: regex },
      { model: regex },
      { variant: regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);

  const docs = await Listing.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('owner', 'name email role isActive createdAt')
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
 * Get all pending listings with pagination and filters.
 */
const getPendingListings = async ({ page = 1, limit = 10, q, listingType, category } = {}) => {
  const filter = { status: 'pending' };
  
  if (listingType && listingType !== 'all') filter.listingType = listingType;
  if (category && category !== 'all') filter.category = category;
  
  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { 'owner.name': regex },
      { 'owner.email': regex },
      { brand: regex },
      { model: regex },
      { variant: regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);
  
  const docs = await Listing.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('owner', 'name email role isActive createdAt')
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
 * Get all approved listings with pagination and filters.
 */
const getApprovedListings = async ({ page = 1, limit = 10, q, listingType, category } = {}) => {
  const filter = { status: 'approved' };
  
  if (listingType && listingType !== 'all') filter.listingType = listingType;
  if (category && category !== 'all') filter.category = category;
  
  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { 'owner.name': regex },
      { 'owner.email': regex },
      { brand: regex },
      { model: regex },
      { variant: regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);
  
  const docs = await Listing.find(filter)
    .sort({ approvedAt: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('owner', 'name email role isActive createdAt')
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
 * Approve a pending listing.
 */
const approveListing = async (listingId, adminId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.status !== 'pending') {
    const err = new Error('Only pending listings can be approved.');
    err.statusCode = 400;
    throw err;
  }

  listing.status = 'approved';
  listing.approvedAt = new Date();
  listing.approvedBy = adminId;
  listing.rejectionReason = '';

  await listing.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'listing_approved',
    targetType: 'listing',
    targetId: listingId,
    description: `Approved listing: ${listing.brand} ${listing.model}`,
  });

  return listing.toPublicObject();
};

/**
 * Reject a pending listing with a reason.
 */
const rejectListing = async (listingId, rejectionReason, adminId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.status !== 'pending') {
    const err = new Error('Only pending listings can be rejected.');
    err.statusCode = 400;
    throw err;
  }

  listing.status = 'rejected';
  listing.rejectionReason = rejectionReason;
  listing.rejectedAt = new Date();
  listing.rejectedBy = adminId;

  await listing.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'listing_rejected',
    targetType: 'listing',
    targetId: listingId,
    description: `Rejected listing: ${listing.brand} ${listing.model}. Reason: ${rejectionReason}`,
  });

  return listing.toPublicObject();
};

/**
 * Get full listing details for admin review (includes registrationNumber).
 */
const getListingAdminDetails = async (listingId) => {
  const listing = await Listing.findById(listingId)
    .populate('owner', 'name email mobile role isActive createdAt');

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  return listing.toAPIObject();
};

/**
 * Delete any listing (admin override). Requires adminId and a deletion reason.
 */
const deleteUserListing = async (listingId, adminId, deletionReason) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  // Log the activity with the acting admin's ID and the deletion reason
  await ActivityLog.create({
    admin: adminId,
    action: 'listing_deleted',
    targetType: 'listing',
    targetId: listingId,
    description: `Deleted listing: ${listing.brand} ${listing.model}. Reason: ${deletionReason}`,
  });

  // Optionally delete images from Cloudinary (best-effort, non-blocking)
  const hasCloudinary =
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY    &&
    process.env.CLOUDINARY_API_SECRET;

  if (hasCloudinary && listing.images.length) {
    try {
        const cloudinary = require('cloudinary').v2;
        const ids = listing.images.map((i) => i.publicId).filter(Boolean);
        if (ids.length) {
          await cloudinary.api.delete_resources(ids, { resource_type: 'image' });
        }
      } catch {
        // Non-critical — log but don't block deletion
      }
  }

  await listing.deleteOne();
};

/**
 * Mark a sale listing as sold.
 */
const markListingAsSold = async (listingId, adminId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.listingType !== 'sale') {
    const err = new Error('Only sale listings can be marked as sold.');
    err.statusCode = 400;
    throw err;
  }

  if (listing.status === 'sold') {
    const err = new Error('Listing is already marked as sold.');
    err.statusCode = 400;
    throw err;
  }

  const previousStatus = listing.status;
  listing.status = 'sold';

  await listing.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'listing_sold',
    targetType: 'listing',
    targetId: listingId,
    description: `Marked listing as sold: ${listing.brand} ${listing.model} (was ${previousStatus})`,
  });

  return listing.toPublicObject();
};

/**
 * Mark a rental listing as unavailable.
 */
const markListingAsUnavailable = async (listingId, adminId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.listingType !== 'rent') {
    const err = new Error('Only rental listings can be marked as unavailable.');
    err.statusCode = 400;
    throw err;
  }

  if (listing.status === 'unavailable') {
    const err = new Error('Listing is already marked as unavailable.');
    err.statusCode = 400;
    throw err;
  }

  const previousStatus = listing.status;
  listing.status = 'unavailable';

  await listing.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'listing_unavailable',
    targetType: 'listing',
    targetId: listingId,
    description: `Marked listing as unavailable: ${listing.brand} ${listing.model} (was ${previousStatus})`,
  });

  return listing.toPublicObject();
};

/**
 * Suspend a user (set isActive to false).
 */
const suspendUser = async (userId, adminId) => {
  const user = await User.findById(userId);

  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error('User is already suspended.');
    err.statusCode = 400;
    throw err;
  }

  // Prevent self-suspension
  if (user._id.toString() === adminId.toString()) {
    const err = new Error('Cannot suspend your own account.');
    err.statusCode = 400;
    throw err;
  }

  // Ensure at least one admin remains active
  const activeAdminsCount = await User.countDocuments({
    role: 'admin',
    isActive: true,
    _id: { $ne: userId },
  });

  if (user.role === 'admin' && activeAdminsCount === 0) {
    const err = new Error('Cannot suspend the last active administrator.');
    err.statusCode = 400;
    throw err;
  }

  user.isActive = false;

  await user.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'user_suspended',
    targetType: 'user',
    targetId: userId,
    description: `Suspended user: ${user.name} (${user.email})`,
  });

  return user.toSafeObject();
};

/**
 * Reactivate a suspended user.
 */
const reactivateUser = async (userId, adminId) => {
  const user = await User.findById(userId);

  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  if (user.isActive) {
    const err = new Error('User is already active.');
    err.statusCode = 400;
    throw err;
  }

  user.isActive = true;

  await user.save();
  
  // Log the activity
  await ActivityLog.create({
    admin: adminId,
    action: 'user_reactivated',
    targetType: 'user',
    targetId: userId,
    description: `Reactivated user: ${user.name} (${user.email})`,
  });

  return user.toSafeObject();
};

/**
 * Get all users (admin).
 */
const getAllUsers = async ({ page = 1, limit = 10, q, role, isActive } = {}) => {
  const filter = {};

  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { name: regex },
      { email: regex },
    ];
  }

  if (role && role !== 'all') filter.role = role;
  if (isActive && isActive !== 'all') filter.isActive = isActive === 'true';

  const skip  = (page - 1) * limit;
  const total = await User.countDocuments(filter);
  
  const docs = await User.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const users = docs.map(({ password, ...rest }) => rest);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get user details with listings (admin).
 */
const getUserDetails = async (userId) => {
  const user = await User.findById(userId).lean();

  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  // Strip password just in case
  const { password, ...safeUser } = user;

  return safeUser;
};

/**
 * Get activity logs (admin).
 */
const getActivityLogs = async ({ page = 1, limit = 10 } = {}) => {
  const skip  = (page - 1) * limit;
  const total = await ActivityLog.countDocuments();
  
  const docs = await ActivityLog.find({})
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('admin', 'name email')
    .lean();

  const logs = docs.map(({ admin, ...rest }) => ({
    ...rest,
    adminName: admin?.name || 'Unknown',
    adminEmail: admin?.email || '',
  }));

  return {
    logs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  getAllListings,
  getPendingListings,
  getApprovedListings,
  approveListing,
  rejectListing,
  getListingAdminDetails,
  deleteUserListing,
  markListingAsSold,
  markListingAsUnavailable,
  suspendUser,
  reactivateUser,
  getAllUsers,
  getUserDetails,
  getActivityLogs,
};
