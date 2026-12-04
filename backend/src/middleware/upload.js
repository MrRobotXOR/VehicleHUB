/**
 * Image upload middleware.
 *
 * Strategy:
 * - If CLOUDINARY_CLOUD_NAME + CLOUDINARY_API_KEY + CLOUDINARY_API_SECRET are
 *   all set, files are piped through Cloudinary's upload_stream API.
 *   multer uses memoryStorage; the controller layer converts req.files entries
 *   into Cloudinary responses via the uploadToCloudinary helper.
 *
 * - If Cloudinary is not configured, multer keeps files in memory and
 *   the service layer stores a data: placeholder URL.
 *   No permanent storage occurs — this is the development fallback only.
 *
 * Always use through the named exports; never import multer directly in routes.
 *
 * Required Cloudinary env vars:
 *   CLOUDINARY_CLOUD_NAME
 *   CLOUDINARY_API_KEY
 *   CLOUDINARY_API_SECRET
 */

'use strict';

const multer = require('multer');

const MAX_FILE_SIZE_MB = 8;
const MAX_FILES        = 10;
const ALLOWED_TYPES    = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

/* ── File filter ───────────────────────────────────────────────────────── */
const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const err = new Error(
      `Unsupported file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP`
    );
    err.statusCode = 422;
    cb(err, false);
  }
};

const limits = {
  fileSize: MAX_FILE_SIZE_MB * 1024 * 1024,
  files:    MAX_FILES,
};

/* ── Always use memory storage ─────────────────────────────────────────── */
// Cloudinary upload is handled post-multer via upload_stream, so multer
// always stores to memory regardless of Cloudinary availability.
const upload = multer({ storage: multer.memoryStorage(), fileFilter, limits });

/* ── Cloudinary availability flag ─────────────────────────────────────── */
const isCloudinaryConfigured = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY    &&
  process.env.CLOUDINARY_API_SECRET
);

/**
 * Upload a single Buffer to Cloudinary via upload_stream.
 * Returns the Cloudinary result object { secure_url, public_id, ... }.
 * Only called when isCloudinaryConfigured === true.
 */
const uploadToCloudinary = (buffer, options = {}) => {
  const cloudinary = require('cloudinary').v2;
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder:         'vehiclehub/listings',
        transformation: [{ width: 1200, height: 800, crop: 'limit', quality: 'auto:good' }],
        ...options,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
};

/**
 * Configure Cloudinary SDK once if credentials are present.
 * Safe to call multiple times — SDK internally de-dupes.
 */
if (isCloudinaryConfigured) {
  const cloudinary = require('cloudinary').v2;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure:     true,  // always use https
  });
}

/* ── Multer middleware ─────────────────────────────────────────────────── */
const uploadImages = upload.array('images', MAX_FILES);

/**
 * Wraps uploadImages so multer errors are forwarded to the Express error handler.
 * After multer runs, if Cloudinary is configured this middleware also streams
 * each file buffer to Cloudinary and replaces req.files with enriched objects
 * that include { path: secure_url, filename: public_id }.
 * Routes and services use req.files uniformly regardless of storage strategy.
 */
const handleImageUpload = (req, res, next) => {
  uploadImages(req, res, async (err) => {
    if (err) {
      // Map multer error codes to 422
      if (err.code === 'LIMIT_FILE_SIZE') {
        const e = new Error(`Each image must be ${MAX_FILE_SIZE_MB} MB or smaller`);
        e.statusCode = 422;
        return next(e);
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        const e = new Error(`Maximum ${MAX_FILES} images per listing`);
        e.statusCode = 422;
        return next(e);
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        const e = new Error('Unexpected file field. Use field name "images"');
        e.statusCode = 422;
        return next(e);
      }
      err.statusCode = err.statusCode || 422;
      return next(err);
    }

    // No files — continue immediately
    if (!req.files || req.files.length === 0) return next();

    // If Cloudinary is configured, upload each buffer and enrich req.files
    if (isCloudinaryConfigured) {
      try {
        const enriched = await Promise.all(
          req.files.map(async (file) => {
            const result = await uploadToCloudinary(file.buffer, {
              resource_type: 'image',
            });
            return {
              ...file,
              path:     result.secure_url,  // used by listingService.buildImageObjects
              filename: result.public_id,   // used for future deletion
            };
          })
        );
        req.files = enriched;
      } catch (cloudErr) {
        const e = new Error('Image upload failed. Please try again.');
        e.statusCode = 503;
        return next(e);
      }
    }
    // In dev-fallback mode req.files keeps the multer memory-storage objects;
    // listingService.buildImageObjects generates data: placeholder URLs from them.

    next();
  });
};

module.exports = { handleImageUpload, isCloudinaryConfigured, uploadToCloudinary };
