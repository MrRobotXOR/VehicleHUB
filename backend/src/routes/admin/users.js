const express = require('express');
const {
  getAllUsers,
  getUserDetails,
  suspendUser,
  reactivateUser,
} = require('../../controllers/userAdminController');
const { protect, requireAdmin } = require('../../middleware/authenticate');

const router = express.Router();

// All admin user routes
router.use(protect);
router.use(requireAdmin);

// Get all users (paginated)
router.get('/', getAllUsers);

// Get user details
router.get('/:id', getUserDetails);

// Suspend a user
router.patch('/:id/suspend', suspendUser);

// Reactivate a user
router.patch('/:id/reactivate', reactivateUser);

module.exports = router;
