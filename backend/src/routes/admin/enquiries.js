const express = require('express');
const {
  adminEnquiries,
  adminGetById,
  updateStatusAction,
  updatePriorityAction,
  assignToAdminAction,
  addAdminMessage,
  addInternalNoteAction,
  getTimelineAction,
} = require('../../controllers/adminEnquiryController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin enquiry routes
router.use(protect);
router.use(requireAdmin);

// Get all enquiries
router.get('/', adminEnquiries);

// Get enquiry details
router.get('/:id', adminGetById);

// Update status
router.patch('/:id/status', updateStatusAction);

// Update priority
router.patch('/:id/priority', updatePriorityAction);

// Assign to admin
router.patch('/:id/assign', assignToAdminAction);

// Add message
router.post('/:id/messages', addAdminMessage);

// Add internal note
router.post('/:id/internal-notes', addInternalNoteAction);

// Get timeline
router.get('/:id/timeline', getTimelineAction);

module.exports = router;
