const express = require('express');
const {
  getPending,
  getApproved,
  approve,
  reject,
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

// Get pending listings
router.get('/pending', getPending);

// Get approved listings
router.get('/approved', getApproved);

// Get full listing details for admin review
router.get('/:id', getById);

// Approve a listing
router.patch('/:id/approve', approve);

// Reject a listing
router.patch('/:id/reject', reject);

// Delete a listing (admin override)
router.delete('/:id', adminDelete);

// Mark a sale listing as sold
router.patch('/:id/mark-sold', markSold);

// Mark a rental listing as unavailable
router.patch('/:id/mark-unavailable', markUnavailable);

module.exports = router;
