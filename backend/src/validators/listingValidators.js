const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors:  errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const THIS_YEAR = new Date().getFullYear();

const createListingRules = [
  body('listingType')
    .notEmpty().withMessage('Listing type is required')
    .isIn(['sale', 'rent']).withMessage('Listing type must be "sale" or "rent"'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['Cars', 'SUVs', 'Trucks', 'Motorcycles', 'Scooters',
           'Electric Vehicles', 'Bicycles', 'Commercial', 'Other'])
    .withMessage('Invalid category'),

  body('brand')
    .trim().notEmpty().withMessage('Brand is required')
    .isLength({ max: 80 }).withMessage('Brand must be 80 characters or fewer'),

  body('model')
    .trim().notEmpty().withMessage('Model is required')
    .isLength({ max: 80 }).withMessage('Model must be 80 characters or fewer'),

  body('manufacturingYear')
    .notEmpty().withMessage('Manufacturing year is required')
    .isInt({ min: 1980, max: THIS_YEAR + 1 })
    .withMessage(`Manufacturing year must be between 1980 and ${THIS_YEAR + 1}`),

  body('fuelType')
    .notEmpty().withMessage('Fuel type is required')
    .isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Other'])
    .withMessage('Invalid fuel type'),

  body('condition')
    .optional()
    .isIn(['New', 'Like New', 'Good', 'Fair', 'Needs Work'])
    .withMessage('Invalid condition value'),

  body('kilometresDriven')
    .optional({ nullable: true })
    .isInt({ min: 0 }).withMessage('Kilometres driven must be a non-negative number'),

  // Sale-specific
  body('sellingPrice')
    .if(body('listingType').equals('sale'))
    .notEmpty().withMessage('Selling price is required for sale listings')
    .isFloat({ min: 0 }).withMessage('Selling price must be a non-negative number'),

  // Rent-specific
  body('rentalPrice')
    .if(body('listingType').equals('rent'))
    .notEmpty().withMessage('Rental price is required for rent listings')
    .isFloat({ min: 0 }).withMessage('Rental price must be a non-negative number'),

  body('rentalPriceUnit')
    .optional()
    .isIn(['hour', 'day', 'week', 'month', ''])
    .withMessage('Invalid rental price unit'),

  body('minimumRentalDuration')
    .optional({ nullable: true })
    .isInt({ min: 1 }).withMessage('Minimum rental duration must be at least 1'),

  body('description')
    .optional()
    .isLength({ max: 3000 }).withMessage('Description must be 3000 characters or fewer'),

  // Location
  body('location.state').optional().trim(),
  body('location.city').optional().trim(),
  body('location.pinCode').optional().trim(),
  body('location.display').optional().trim(),

  handleValidationErrors,
];

const updateListingRules = [
  body('listingType')
    .optional()
    .isIn(['sale', 'rent']).withMessage('Listing type must be "sale" or "rent"'),

  body('category')
    .optional()
    .isIn(['Cars', 'SUVs', 'Trucks', 'Motorcycles', 'Scooters',
           'Electric Vehicles', 'Bicycles', 'Commercial', 'Other'])
    .withMessage('Invalid category'),

  body('brand')
    .optional().trim()
    .isLength({ max: 80 }).withMessage('Brand must be 80 characters or fewer'),

  body('model')
    .optional().trim()
    .isLength({ max: 80 }).withMessage('Model must be 80 characters or fewer'),

  body('manufacturingYear')
    .optional()
    .isInt({ min: 1980, max: THIS_YEAR + 1 })
    .withMessage(`Manufacturing year must be between 1980 and ${THIS_YEAR + 1}`),

  body('fuelType')
    .optional()
    .isIn(['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Other'])
    .withMessage('Invalid fuel type'),

  body('status')
    .not().exists()
    .withMessage('You cannot change the listing status directly'),

  body('description')
    .optional()
    .isLength({ max: 3000 }).withMessage('Description must be 3000 characters or fewer'),

  handleValidationErrors,
];

module.exports = { createListingRules, updateListingRules };
