const express = require('express');
const {
  getSaleListings,
  getRentalListings,
  getListingById,
} = require('../controllers/publicListingController');

const router = express.Router();

// Public sale listings
router.get('/sale', getSaleListings);

// Public rental listings
router.get('/rent', getRentalListings);

// Single listing by ID
router.get('/:id', getListingById);

module.exports = router;
