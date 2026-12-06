const express = require('express');
const {
  adminRentalRequestsHandler,
  adminStartReviewHandler,
  adminSendMessageToOwnerHandler,
  adminConfirmRequestHandler,
  adminRejectRequestHandler,
  adminCheckAvailabilityHandler,
} = require('../../controllers/adminRentalRequestController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin rental request routes
router.use(protect);
router.use(requireAdmin);

// Get all rental requests
router.get('/', adminRentalRequestsHandler);

// Admin start review of request
router.patch('/:id/start-review', adminStartReviewHandler);

// Admin send message to owner
router.post('/:id/message-to-owner', adminSendMessageToOwnerHandler);

// Admin confirm request (after owner acceptance)
router.patch('/:id/confirm', adminConfirmRequestHandler);

// Admin reject request
router.patch('/:id/reject', adminRejectRequestHandler);

// Admin check vehicle availability
router.get('/availability/:listingId', adminCheckAvailabilityHandler);

module.exports = router;
