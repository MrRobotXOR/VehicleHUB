const express = require('express');
const {
  createRentalRequestHandler,
  getCustomerRentalRequestsHandler,
  getOwnerRentalRequestsHandler,
  getOwnerUpcomingRentalsHandler,
  getVehicleAvailabilityHandler,
  getRentalRequestByIdHandler,
  ownerAcceptRequestHandler,
  ownerRejectRequestHandler,
  ownerRequestChangesHandler,
  completeRentalRequestHandler,
  cancelRentalRequestHandler,
} = require('../controllers/rentalRequestController');
const { protect } = require('../middleware/authenticate');

const router = express.Router();

// All routes require authentication
router.use(protect);

// POST /api/v1/rental-requests - Create a new rental request
router.post('/', createRentalRequestHandler);

// GET /api/v1/rental-requests/customer - Get customer's rental requests
router.get('/customer', getCustomerRentalRequestsHandler);

// GET /api/v1/rental-requests/owner - Get owner's rental requests
router.get('/owner', getOwnerRentalRequestsHandler);

// GET /api/v1/rental-requests/owner/upcoming - Get owner's upcoming accepted rentals
router.get('/owner/upcoming', getOwnerUpcomingRentalsHandler);

// GET /api/v1/rental-requests/owner/availability/:listingId - Get owner's vehicle availability
router.get('/owner/availability/:listingId', getVehicleAvailabilityHandler);

// GET /api/v1/rental-requests/:id - Get a single rental request
router.get('/:id', getRentalRequestByIdHandler);

// PATCH /api/v1/rental-requests/:id/accept - Owner accept request
router.patch('/:id/accept', ownerAcceptRequestHandler);

// PATCH /api/v1/rental-requests/:id/reject - Owner reject request
router.patch('/:id/reject', ownerRejectRequestHandler);

// PATCH /api/v1/rental-requests/:id/request-changes - Owner request date changes
router.patch('/:id/request-changes', ownerRequestChangesHandler);

// PATCH /api/v1/rental-requests/:id/complete - Complete rental
router.patch('/:id/complete', completeRentalRequestHandler);

// DELETE /api/v1/rental-requests/:id/cancel - Cancel rental request
router.delete('/:id/cancel', cancelRentalRequestHandler);

module.exports = router;
