const express = require('express');
const adminStatsRoutes  = require('./stats');
const adminListings     = require('./listings');
const adminUsers        = require('./users');

const router = express.Router();

router.use('/stats',  adminStatsRoutes);
router.use('/listings', adminListings);
router.use('/users',  adminUsers);

module.exports = router;
