const express = require('express');
const {
  getAll,
  getPending,
  getApproved,
  getById,
  adminDelete,
  markSold,
  markUnavailable,
} = require('../../controllers/listingAdminController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin listing routes
router.use(protect);
router.use(requireAdmin);

// Get all listings (any status)
router.get('/all', getAll);

// Get pending listings
router.get('/pending', getPending);

// Get approved listings
router.get('/approved', getApproved);

// Get full listing details for admin review
router.get('/:id', getById);

// Delete a listing (admin override — requires deletionReason in body)
router.delete('/:id', adminDelete);

// Mark a sale listing as sold
router.patch('/:id/mark-sold', markSold);

// Mark a rental listing as unavailable
router.patch('/:id/mark-unavailable', markUnavailable);

module.exports = router;
