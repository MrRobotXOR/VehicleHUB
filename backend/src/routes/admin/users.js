const express = require('express');
const {
  getAll,
  getById,
  suspend,
  reactivate,
} = require('../../controllers/userAdminController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin user routes
router.use(protect);
router.use(requireAdmin);

// Get all users (paginated)
router.get('/', getAll);

// Get user details
router.get('/:id', getById);

// Suspend a user
router.patch('/:id/suspend', suspend);

// Reactivate a user
router.patch('/:id/reactivate', reactivate);

module.exports = router;
