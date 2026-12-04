const express = require('express');
const healthRoutes        = require('./health');
const authRoutes          = require('./auth');
const listingRoutes       = require('./listings');
const adminListings       = require('./admin/listings');
const adminUsers          = require('./admin/users');
const adminEnquiries      = require('./admin/enquiries');
const publicListingRoutes = require('./publicListings');
const enquiryRoutes       = require('./enquiries');
const notificationRoutes  = require('./notifications');

const router = express.Router();

router.use('/health',         healthRoutes);
router.use('/auth',           authRoutes);
router.use('/listings',       listingRoutes);
router.use('/admin/listings', adminListings);
router.use('/admin/users',    adminUsers);
router.use('/admin/enquiries', adminEnquiries);
router.use('/public/listings', publicListingRoutes);
router.use('/enquiries',      enquiryRoutes);
router.use('/notifications',  notificationRoutes);

module.exports = router;
