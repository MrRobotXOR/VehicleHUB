const express = require('express');
const {
  getAvailabilityHandler,
  blockDatesHandler,
  unblockDatesHandler,
  checkAvailabilityHandler,
  pauseListingHandler,
  resumeListingHandler,
  getPausedListingsHandler,
} = require('../controllers/listingAvailabilityController');
const { protect } = require('../middleware/authenticate');

const router = express.Router();

// All routes require authentication
router.use(protect);

// GET /api/v1/availability/:listingId - Get vehicle availability
router.get('/:listingId', getAvailabilityHandler);

// POST /api/v1/availability/:listingId/block - Block dates
router.post('/:listingId/block', blockDatesHandler);

// POST /api/v1/availability/:listingId/unblock - Unblock dates
router.post('/:listingId/unblock', unblockDatesHandler);

// GET /api/v1/availability/:listingId/check - Check date availability
router.get('/:listingId/check', checkAvailabilityHandler);

// PATCH /api/v1/availability/:listingId/pause - Pause listing
router.patch('/:listingId/pause', pauseListingHandler);

// PATCH /api/v1/availability/:listingId/resume - Resume listing
router.patch('/:listingId/resume', resumeListingHandler);

// GET /api/v1/availability/paused - Get owner's paused listings
router.get('/paused', getPausedListingsHandler);

module.exports = router;
