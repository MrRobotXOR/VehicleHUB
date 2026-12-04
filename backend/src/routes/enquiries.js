const express = require('express');
const { protect } = require('../middleware/authenticate');
const {
  create,
  myEnquiries,
  getById,
  reply,
} = require('../controllers/enquiryController');
const {
  ownerEnquiries,
  ownerReply,
} = require('../controllers/ownerEnquiryController');

const router = express.Router();

// Public route for creating enquiries (vehicle ID in path)
router.post('/vehicle/:vehicleId', create);

// Protected routes for authenticated users
router.use(protect);

// Get customer's enquiries
router.get('/my-enquiries', myEnquiries);

// Get a single enquiry
router.get('/:id', getById);

// Customer replies to enquiry
router.post('/:id/reply', reply);

// Owner routes
router.get('/owner-enquiries', ownerEnquiries);
router.post('/owner-enquiries/:id/owner-reply', ownerReply);

module.exports = router;
