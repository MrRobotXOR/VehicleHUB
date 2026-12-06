const express = require('express');
const {
  searchBuyListings,
  searchRentListings,
  getNearbyListings,
  getLocationSuggestions,
  getBrandsByCategory,
} = require('../controllers/searchController');

const router = express.Router();

// Buy search with advanced filters
router.get('/buy', searchBuyListings);

// Rent search with advanced filters
router.get('/rent', searchRentListings);

// Nearby discovery
router.get('/nearby', getNearbyListings);

// Location suggestions
router.get('/locations', getLocationSuggestions);

// Brands by category
router.get('/brands', getBrandsByCategory);

module.exports = router;
