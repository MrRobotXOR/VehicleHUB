const express = require('express');
const { protect } = require('../middleware/authenticate');
const {
  getNotificationsAction,
  markAsReadAction,
  markAllAsReadAction,
} = require('../controllers/notificationController');

const router = express.Router();

router.use(protect);

// Get notifications
router.get('/', getNotificationsAction);

// Mark notification as read
router.patch('/:id/read', markAsReadAction);

// Mark all as read
router.patch('/read-all', markAllAsReadAction);

module.exports = router;
