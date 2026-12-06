const mongoose = require('mongoose');

/**
 * Listing statuses
 * ─────────────────
 * pending    – awaiting admin review (default for new listings)
 * approved   – live on the marketplace
 * rejected   – admin declined; rejectionReason stored
 * sold       – sale listing marked sold by owner or admin
 * unavailable– rental listing taken offline by owner
 */
const LISTING_STATUSES = ['pending', 'approved', 'rejected', 'sold', 'unavailable'];

const imageSchema = new mongoose.Schema(
  {
    url:       { type: String, required: true },
    publicId:  { type: String, default: '' },   // Cloudinary public_id for deletion
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    state:      { type: String, trim: true, default: '' },
    city:       { type: String, trim: true, default: '' },
    pinCode:    { type: String, trim: true, default: '' },
    // display is the only field exposed publicly (never full address)
    display:    { type: String, trim: true, default: '' },
    // GeoJSON Point for geospatial queries (optional - for advanced nearby search)
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        validate: {
          validator: (coords) => {
            return Array.isArray(coords) && coords.length === 2 &&
                   coords[0] >= -180 && coords[0] <= 180 && // longitude
                   coords[1] >= -90 && coords[1] <= 90;     // latitude
          },
          message: 'Coordinates must be [longitude, latitude] in valid ranges'
        }
      }
    }
  },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    /* ── Ownership ── */
    owner: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Owner is required'],
      index:    true,
    },

    /* ── Listing type ── */
    listingType: {
      type:     String,
      enum:     ['sale', 'rent'],
      required: [true, 'Listing type is required'],
    },

    /* ── Vehicle basics ── */
    category: {
      type:     String,
      enum:     ['Cars', 'SUVs', 'Trucks', 'Motorcycles', 'Scooters',
                 'Electric Vehicles', 'Bicycles', 'Commercial', 'Other'],
      required: [true, 'Category is required'],
    },
    brand: {
      type:      String,
      required:  [true, 'Brand is required'],
      trim:      true,
      maxlength: [80, 'Brand must be 80 characters or fewer'],
    },
    model: {
      type:      String,
      required:  [true, 'Model is required'],
      trim:      true,
      maxlength: [80, 'Model must be 80 characters or fewer'],
    },
    variant: {
      type:  String,
      trim:  true,
      default: '',
    },
    manufacturingYear: {
      type:     Number,
      required: [true, 'Manufacturing year is required'],
      min:      [1980, 'Year must be 1980 or later'],
      max:      [new Date().getFullYear() + 1, 'Year cannot be in the future'],
    },
    fuelType: {
      type: String,
      enum: ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Other'],
      required: [true, 'Fuel type is required'],
    },
    transmission: {
      type: String,
      enum: ['Automatic', 'Manual', 'CVT', 'Not Applicable', ''],
      default: '',
    },
    kilometresDriven: {
      type:    Number,
      min:     [0, 'Kilometres cannot be negative'],
      default: null,
    },
    condition: {
      type:    String,
      enum:    ['New', 'Like New', 'Good', 'Fair', 'Needs Work'],
      default: 'Good',
    },
    // Registration number — stored privately, never returned in public API responses
    registrationNumber: {
      type:   String,
      trim:   true,
      select: false,
      default: '',
    },

    /* ── Images ── */
    images: {
      type:    [imageSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message:   'Maximum 10 images allowed per listing',
      },
    },

    /* ── Pricing — sale ── */
    sellingPrice: {
      type: Number,
      min:  [0, 'Price cannot be negative'],
      default: null,
    },
    isPriceNegotiable: {
      type:    Boolean,
      default: false,
    },

    /* ── Pricing — rent ── */
    rentalPrice: {
      type: Number,
      min:  [0, 'Rental price cannot be negative'],
      default: null,
    },
    rentalPriceUnit: {
      type:    String,
      enum:    ['hour', 'day', 'week', 'month', ''],
      default: 'day',
    },
    minimumRentalDuration: {
      type:    Number,
      min:     [1, 'Minimum duration must be at least 1'],
      default: 1,
    },
    securityDeposit: {
      type:    Number,
      min:     [0, 'Deposit cannot be negative'],
      default: null,
    },
    additionalCharges: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Rental availability ── */
    rentalAvailability: {
      type:    String,
      trim:    true,
      default: '',
    },
    availableFrom: {
      type:    Date,
      default: null,
    },
    availableUntil: {
      type:    Date,
      default: null,
    },
    blockedDates: {
      type:    [{
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
      }],
      default: [],
    },
    driveType: {
      type:    String,
      enum:    ['Self-Drive', 'With Driver', 'Both', ''],
      default: '',
    },
    rentalTerms: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Location ── */
    location: {
      type:    locationSchema,
      default: () => ({}),
    },

    /* ── Description ── */
    description: {
      type:      String,
      trim:      true,
      maxlength: [3000, 'Description must be 3000 characters or fewer'],
      default:   '',
    },
    features: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Admin status ── */
    status: {
      type:    String,
      enum:    LISTING_STATUSES,
      default: 'pending',
      index:   true,
    },
    rejectionReason: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Admin approval metadata ── */
    approvedAt: {
      type:    Date,
      default: null,
    },
    approvedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
    },
    rejectedAt: {
      type:    Date,
      default: null,
    },
    rejectedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
    },
  },
  {
    timestamps: true,
    toJSON:  { virtuals: true },
    toObject: { virtuals: true },
  }
);

/* ── Compound indexes ───────────────────────────────────────────────────── */
listingSchema.index({ owner: 1, status: 1 });
listingSchema.index({ listingType: 1, status: 1, category: 1 });

/* ── Search indexes ──────────────────────────────────────────────────────── */
// Text search index for keyword search on brand, model, description
listingSchema.index({ brand: 'text', model: 'text', variant: 'text', description: 'text' });

// Geospatial index for location-based search
listingSchema.index({ 'location.state': 1, 'location.city': 1, 'location.pinCode': 1 });

// Geospatial 2dsphere index for distance-based search (requires GeoJSON coordinates)
listingSchema.index({ 'location.coordinates': '2dsphere' });

// Rental-specific index
listingSchema.index({ listingType: 'rent', status: 1, rentalPrice: 1, 'location.city': 1 });

// Sale-specific index
listingSchema.index({ listingType: 'sale', status: 1, sellingPrice: 1, 'location.state': 1 });

/* ── Virtual: primaryImageUrl ───────────────────────────────────────────── */
listingSchema.virtual('primaryImageUrl').get(function () {
  if (!this.images || !this.images.length) return '';
  const primary = this.images.find((img) => img.isPrimary);
  return primary ? primary.url : this.images[0].url;
});

/* ── toPublicObject — strips sensitive fields for public API responses ───── */
listingSchema.methods.toPublicObject = function () {
  const obj = this.toObject({ 
    virtuals: true,
    transform: (doc, ret) => {
      if (ret._id) {
        ret._id = ret._id.toString();
        ret.id = ret._id;
      }
      return ret;
    }
  });
  delete obj.registrationNumber;
  // Strip internal publicIds from image objects
  if (obj.images) {
    obj.images = obj.images.map(({ url, isPrimary }) => ({ url, isPrimary }));
  }
  return obj;
};

/* ── toAPIObject — for backward compatibility with rental requests ─────────── */
listingSchema.methods.toAPIObject = function () {
  const obj = this.toObject({ 
    virtuals: true,
    transform: (doc, ret) => {
      if (ret._id) {
        ret._id = ret._id.toString();
        ret.id = ret._id;
      }
      return ret;
    }
  });
  delete obj.registrationNumber;
  // Strip internal publicIds from image objects
  if (obj.images) {
    obj.images = obj.images.map(({ url, isPrimary }) => ({ url, isPrimary }));
  }
  return obj;
};

const Listing = mongoose.model('Listing', listingSchema);

module.exports = Listing;
