const Listing = require('../models/Listing');

/**
 * Build the image array from uploaded files.
 * Supports both Cloudinary (file has .path + .filename) and
 * memory-storage dev fallback (file has .buffer).
 */
const buildImageObjects = (files = [], existingImages = []) => {
  if (!files.length) return existingImages;

  const newImages = files.map((file, idx) => {
    // Cloudinary storage sets .path = secure_url, .filename = public_id
    if (file.path) {
      return {
        url:       file.path,
        publicId:  file.filename || '',
        isPrimary: idx === 0 && existingImages.length === 0,
      };
    }
    // Memory storage fallback — generate a placeholder data URL marker
    // so the system can store something valid; replace in production with real storage
    return {
      url:       `data:${file.mimetype};size=${file.size};name=${file.originalname}`,
      publicId:  '',
      isPrimary: idx === 0 && existingImages.length === 0,
    };
  });

  const combined = [...existingImages, ...newImages];
  // Ensure exactly one primary
  const hasPrimary = combined.some((i) => i.isPrimary);
  if (!hasPrimary && combined.length) combined[0].isPrimary = true;
  return combined;
};

/**
 * Create a new listing.
 * Always starts with status = 'pending'.
 */
const createListing = async (ownerId, data, files = []) => {
  const images = buildImageObjects(files);

  // Explicitly prevent any status override from the client
  const { status, rejectionReason, owner, ...rawData } = data;

  // Coerce numeric and date fields — form submissions arrive as strings
  const DATE_FIELDS   = ['availableFrom', 'availableUntil'];
  const NUMBER_FIELDS = ['manufacturingYear', 'sellingPrice', 'rentalPrice',
                         'minimumRentalDuration', 'securityDeposit', 'kilometresDriven'];

  const safeData = { ...rawData };
  DATE_FIELDS.forEach((f) => {
    if (safeData[f] === '' || safeData[f] === null) safeData[f] = null;
  });
  NUMBER_FIELDS.forEach((f) => {
    if (safeData[f] === '' || safeData[f] === null) safeData[f] = null;
    else if (safeData[f] !== undefined) safeData[f] = Number(safeData[f]);
  });

  const listing = await Listing.create({
    ...safeData,
    owner:  ownerId,
    images,
    status: 'pending',
  });

  return listing.toPublicObject();
};

/**
 * Get dashboard statistics for a user.
 */
const getDashboardStats = async (ownerId) => {
  const mongoose = require('mongoose');
  // Ensure we have an ObjectId for the aggregate $match
  const ownerObjectId = typeof ownerId === 'string'
    ? new mongoose.Types.ObjectId(ownerId)
    : ownerId;

  const counts = await Listing.aggregate([
    { $match: { owner: ownerObjectId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const stats = {
    total:       0,
    pending:     0,
    approved:    0,
    rejected:    0,
    sold:        0,
    unavailable: 0,
  };

  counts.forEach(({ _id, count }) => {
    stats[_id]  = count;
    stats.total += count;
  });

  return stats;
};

/**
 * Get paginated listings for the authenticated owner.
 */
const getMyListings = async (ownerId, { page = 1, limit = 10, status, listingType, q } = {}) => {
  const filter = { owner: ownerId };
  if (status      && status !== 'all')      filter.status      = status;
  if (listingType && listingType !== 'all') filter.listingType = listingType;
  if (q) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { brand: regex },
      { model: regex },
      { variant: regex },
      { 'location.city': regex },
    ];
  }

  const skip  = (page - 1) * limit;
  const total = await Listing.countDocuments(filter);
  const docs  = await Listing.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Strip registrationNumber from results (lean docs don't have select:false enforcement)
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
 * Get a single listing owned by the user. 403 if not owner.
 */
const getMyListingById = async (ownerId, listingId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('You do not have permission to access this listing');
    err.statusCode = 403;
    throw err;
  }

  // Include registrationNumber for the owner viewing their own listing
  return listing.toObject({ virtuals: true });
};

/**
 * Update a listing. If material fields change on an approved listing,
 * reset status to 'pending' so the admin reviews again.
 */
const MATERIAL_FIELDS = [
  'listingType', 'category', 'brand', 'model', 'variant',
  'manufacturingYear', 'fuelType', 'transmission', 'sellingPrice',
  'rentalPrice', 'rentalPriceUnit', 'description',
];

const updateListing = async (ownerId, listingId, data, files = []) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('You do not have permission to edit this listing');
    err.statusCode = 403;
    throw err;
  }

  // Strip fields the user must not change directly
  const { status, rejectionReason, owner, ...rawData } = data;

  // Sanitize empty strings for Date and Number fields so Mongoose doesn't
  // attempt to cast '' and throw a CastError.
  const DATE_FIELDS   = ['availableFrom', 'availableUntil'];
  const NUMBER_FIELDS = ['manufacturingYear', 'sellingPrice', 'rentalPrice',
                         'minimumRentalDuration', 'securityDeposit', 'kilometresDriven'];

  const safeData = { ...rawData };
  DATE_FIELDS.forEach((f) => {
    if (safeData[f] === '' || safeData[f] === null) safeData[f] = null;
  });
  NUMBER_FIELDS.forEach((f) => {
    if (safeData[f] === '' || safeData[f] === null) safeData[f] = null;
    else if (safeData[f] !== undefined) safeData[f] = Number(safeData[f]);
  });

  // Check if any material field changed on an approved listing
  const isMaterialChange = listing.status === 'approved' &&
    MATERIAL_FIELDS.some(
      (field) => safeData[field] !== undefined &&
                 String(safeData[field]) !== String(listing[field] || '')
    );

  // Handle new images if any
  if (files.length) {
    safeData.images = buildImageObjects(files, listing.images);
  }

  // Apply update
  Object.assign(listing, safeData);

  // If material fields changed, return to pending so admin re-reviews
  if (isMaterialChange) {
    listing.status = 'pending';
    listing.rejectionReason = '';
  }

  await listing.save();
  return listing.toPublicObject();
};

/**
 * Delete a listing owned by the user.
 */
const deleteListing = async (ownerId, listingId) => {
  const listing = await Listing.findById(listingId);

  if (!listing) {
    const err = new Error('Listing not found');
    err.statusCode = 404;
    throw err;
  }

  if (listing.owner.toString() !== ownerId.toString()) {
    const err = new Error('You do not have permission to delete this listing');
    err.statusCode = 403;
    throw err;
  }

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

module.exports = {
  createListing,
  getDashboardStats,
  getMyListings,
  getMyListingById,
  updateListing,
  deleteListing,
};
