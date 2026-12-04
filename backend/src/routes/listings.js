const express = require('express');
const { protect }             = require('../middleware/authenticate');
const { handleImageUpload }   = require('../middleware/upload');
const {
  create, stats, myListings, myListingById, update, remove,
} = require('../controllers/listingController');
const {
  createListingRules,
  updateListingRules,
} = require('../validators/listingValidators');

const router = express.Router();

// All listing routes require authentication
router.use(protect);

// Dashboard statistics
router.get('/dashboard/stats', stats);

// Owner's listing management
router.get('/my',      myListings);
router.get('/my/:id',  myListingById);
router.put('/my/:id',  handleImageUpload, updateListingRules, update);
router.delete('/my/:id', remove);

// Create a new listing
router.post('/', handleImageUpload, createListingRules, create);

module.exports = router;
