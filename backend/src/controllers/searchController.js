const {
  getApprovedSaleListings,
  getApprovedRentalListings,
  getPublicListingById,
} = require('../services/publicListingService');

const Listing = require('../models/Listing');

/**
 * Get search results for buy/sale listings with advanced filters.
 */
const searchBuyListings = async (req, res, next) => {
  try {
    const { 
      page = 1, limit = 12, q, category, brand, model,
      minPrice, maxPrice, yearMin, yearMax, fuel, transmission,
      state, city, pinCode
    } = req.query;

    const filter = {
      listingType: 'sale',
    };

    // Exclude sold listings from buy results
    filter.status = { $nin: ['sold'] };

    if (category && category !== 'all') filter.category = category;
    if (brand && brand !== 'all') filter.brand = brand;
    if (model && model !== 'all') filter.model = model;
    if (fuel && fuel !== 'all') filter.fuelType = fuel;
    if (transmission && transmission !== 'all') filter.transmission = transmission;

    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { brand: regex },
        { model: regex },
        { variant: regex },
        { description: regex },
      ];
    }

    // Price range
    if (minPrice || maxPrice) {
      filter.sellingPrice = {};
      if (minPrice) filter.sellingPrice.$gte = parseInt(minPrice, 10);
      if (maxPrice) filter.sellingPrice.$lte = parseInt(maxPrice, 10);
    }

    // Year range
    if (yearMin || yearMax) {
      filter.manufacturingYear = {};
      if (yearMin) filter.manufacturingYear.$gte = parseInt(yearMin, 10);
      if (yearMax) filter.manufacturingYear.$lte = parseInt(yearMax, 10);
    }

    // Location filters
    if (state) {
      filter['location.state'] = { $regex: new RegExp(state, 'i') };
    }
    if (city) {
      filter['location.city'] = { $regex: new RegExp(city, 'i') };
    }
    if (pinCode) {
      filter['location.pinCode'] = pinCode;
    }

    const skip  = (page - 1) * limit;
    const total = await Listing.countDocuments(filter);

    const sortOption = {};
    const sort = req.query.sort;
    if (sort === 'price_asc') sortOption.sellingPrice = 1;
    else if (sort === 'price_desc') sortOption.sellingPrice = -1;
    else if (sort === 'year_desc') sortOption.manufacturingYear = -1;
    else sortOption.createdAt = -1;

    const docs = await Listing.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean();

    const listings = docs.map(({ registrationNumber, ...rest }) => rest);

    res.status(200).json({
      success: true,
      data: {
        listings,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          category,
          brand,
          model,
          fuel,
          transmission,
          minPrice,
          maxPrice,
          yearMin,
          yearMax,
          state,
          city,
          pinCode,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get search results for rent listings with advanced filters.
 */
const searchRentListings = async (req, res, next) => {
  try {
    const {
      page = 1, limit = 12, q, category, brand,
      minPrice, maxPrice, rentalPriceUnit,
      state, city, pinCode
    } = req.query;

    const filter = {
      listingType: 'rent',
    };

    // Exclude sold and unavailable listings from rent results
    filter.status = { $nin: ['sold', 'unavailable'] };

    if (category && category !== 'all') filter.category = category;
    if (brand && brand !== 'all') filter.brand = brand;

    if (q) {
      const regex = new RegExp(q.trim(), 'i');
      filter.$or = [
        { brand: regex },
        { model: regex },
        { variant: regex },
        { description: regex },
      ];
    }

    // Price range
    if (minPrice || maxPrice) {
      filter.rentalPrice = {};
      if (minPrice) filter.rentalPrice.$gte = parseInt(minPrice, 10);
      if (maxPrice) filter.rentalPrice.$lte = parseInt(maxPrice, 10);
    }

    // Rental price unit
    if (rentalPriceUnit && rentalPriceUnit !== 'all') {
      filter.rentalPriceUnit = rentalPriceUnit;
    }

    // Location filters
    if (state) {
      filter['location.state'] = { $regex: new RegExp(state, 'i') };
    }
    if (city) {
      filter['location.city'] = { $regex: new RegExp(city, 'i') };
    }
    if (pinCode) {
      filter['location.pinCode'] = pinCode;
    }

    const skip  = (page - 1) * limit;
    const total = await Listing.countDocuments(filter);

    const sortOption = {};
    const sort = req.query.sort;
    if (sort === 'price_asc') sortOption.rentalPrice = 1;
    else if (sort === 'price_desc') sortOption.rentalPrice = -1;
    else if (sort === 'year_desc') sortOption.manufacturingYear = -1;
    else sortOption.createdAt = -1;

    const docs = await Listing.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean();

    const listings = docs.map(({ registrationNumber, ...rest }) => rest);

    res.status(200).json({
      success: true,
      data: {
        listings,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        filters: {
          category,
          brand,
          minPrice,
          maxPrice,
          rentalPriceUnit,
          state,
          city,
          pinCode,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get location suggestions based on search query.
 */
const getLocationSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(200).json({
        success: true,
        data: { suggestions: [] },
      });
    }

    const regex = new RegExp(q.trim(), 'i');

    // Get unique states
    const states = await Listing.aggregate([
      { $match: { 'location.state': { $exists: true, $ne: '' } } },
      { $group: { _id: '$location.state' } },
      { $limit: 10 },
    ]);

    // Get unique cities
    const cities = await Listing.aggregate([
      { $match: { 'location.city': { $exists: true, $ne: '' } } },
      { $group: { _id: '$location.city' } },
      { $limit: 10 },
    ]);

    const suggestions = [
      ...states.map(s => ({ type: 'state', value: s._id })),
      ...cities.map(c => ({ type: 'city', value: c._id })),
    ];

    res.status(200).json({
      success: true,
      data: { suggestions },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get unique brands for a category.
 */
const getBrandsByCategory = async (req, res, next) => {
  try {
    const { category, mode } = req.query;

    const filter = { status: 'approved' };
    if (category && category !== 'all') filter.category = category;
    if (mode === 'sale') filter.listingType = 'sale';
    else if (mode === 'rent') filter.listingType = 'rent';

    const brands = await Listing.aggregate([
      { $match: filter },
      { $group: { _id: '$brand' } },
      { $sort: { _id: 1 } },
    ]);

    const brandList = brands.map(b => b._id).filter(Boolean);

    res.status(200).json({
      success: true,
      data: { brands: brandList },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  searchBuyListings,
  searchRentListings,
  getLocationSuggestions,
  getBrandsByCategory,
};
