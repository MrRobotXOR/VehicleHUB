const express = require('express');
const { getStats } = require('../../controllers/adminStatsController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin stats routes
router.use(protect);
router.use(requireAdmin);

// Get admin statistics
router.get('/', getStats);

module.exports = router;
