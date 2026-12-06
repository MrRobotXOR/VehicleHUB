const express = require('express');
const healthRoutes        = require('./health');
const authRoutes          = require('./auth');
const listingRoutes       = require('./listings');
const listingAvailability = require('./listingAvailability');
const adminListings       = require('./admin/listings');
const adminUsers          = require('./admin/users');
const adminEnquiries      = require('./admin/enquiries');
const adminRentalRequests = require('./admin/rentalRequests');
const publicListingRoutes = require('./publicListings');
const enquiryRoutes       = require('./enquiries');
const notificationRoutes  = require('./notifications');
const rentalRequestRoutes = require('./rentalRequests');
const searchRoutes        = require('./search');

const router = express.Router();

router.use('/health',         healthRoutes);
router.use('/auth',           authRoutes);
router.use('/listings',       listingRoutes);
router.use('/availability',   listingAvailability);
router.use('/admin/listings', adminListings);
router.use('/admin/users',    adminUsers);
router.use('/admin/enquiries', adminEnquiries);
router.use('/admin/rental-requests', adminRentalRequests);
router.use('/public/listings', publicListingRoutes);
router.use('/enquiries',      enquiryRoutes);
router.use('/notifications', notificationRoutes);
router.use('/rental-requests', rentalRequestRoutes);
router.use('/search', searchRoutes);

module.exports = router;
