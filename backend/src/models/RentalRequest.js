const mongoose = require('mongoose');

// Status transition map - defines valid next statuses
const VALID_STATUS_TRANSITIONS = {
  'pending': ['under_review', 'waiting_for_owner', 'waiting_for_customer', 'rejected_by_owner', 'cancelled'],
  'under_review': ['waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'rejected_by_owner', 'cancelled', 'confirmed'],
  'waiting_for_owner': ['under_review', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'waiting_for_customer': ['under_review', 'waiting_for_owner', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'changes_requested': ['waiting_for_customer', 'accepted_by_owner', 'rejected_by_owner', 'cancelled'],
  'accepted_by_owner': ['waiting_for_customer', 'confirmed', 'cancelled'],
  'rejected_by_owner': [],
  'confirmed': ['completed', 'cancelled'],
  'cancelled': [],
  'completed': [],
};

const RENTAL_REQUEST_STATUSES = Object.keys(VALID_STATUS_TRANSITIONS);

const RENTAL_REQUEST_PRIORITIES = ['low', 'normal', 'high'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type:     String,
      enum:     RENTAL_REQUEST_STATUSES,
      required: [true, 'Status is required'],
    },
    updatedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Updated by is required'],
    },
    updatedAt: {
      type:     Date,
      default:  Date.now,
    },
    note: {
      type:     String,
      trim:     true,
      default:  '',
    },
  },
  { _id: false }
);

const rentalRequestSchema = new mongoose.Schema(
  {
    /* ── Customer Information ── */
    customer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Customer is required'],
      index:    true,
    },
    customerName: {
      type:      String,
      required:  [true, 'Customer name is required'],
      trim:      true,
      maxlength: [80, 'Name must be 80 characters or fewer'],
    },
    customerEmail: {
      type:     String,
      required: [true, 'Customer email is required'],
      trim:     true,
      lowercase: true,
      match:    [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },
    customerPhone: {
      type:     String,
      trim:     true,
      default:  '',
      match:    [/^[+\d\s\-()\\.]{7,20}$/, 'Please enter a valid phone number'],
    },

    /* ── Rental Information ── */
    listing: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Listing',
      required: [true, 'Listing is required'],
      index:    true,
    },
    vehicleOwner: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Vehicle owner is required'],
      index:    true,
    },
    listingType: {
      type:     String,
      enum:     ['rent'],
      required: [true, 'Listing type must be rent'],
    },

    /* ── Rental Dates ── */
    startDate: {
      type:     Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type:     Date,
      required: [true, 'End date is required'],
    },
    rentalDuration: {
      type:     Number,
      min:      [1, 'Duration must be at least 1 day'],
      required: [true, 'Rental duration is required'],
    },

    /* ── Pricing ── */
    dailyRate: {
      type:     Number,
      min:      [0, 'Rate cannot be negative'],
      required: [true, 'Daily rate is required'],
    },
    totalAmount: {
      type:     Number,
      min:      [0, 'Total cannot be negative'],
      required: [true, 'Total amount is required'],
    },
    securityDeposit: {
      type:    Number,
      min:     [0, 'Deposit cannot be negative'],
      default: 0,
    },

    /* ── Additional Information ── */
    message: {
      type:      String,
      trim:      true,
      required:  [true, 'Message is required'],
      maxlength: [3000, 'Message must be 3000 characters or fewer'],
    },
    specialRequests: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Status and Priority ── */
    status: {
      type:     String,
      enum:     RENTAL_REQUEST_STATUSES,
      default:  'pending',
      index:    true,
    },
    priority: {
      type:     String,
      enum:     RENTAL_REQUEST_PRIORITIES,
      default:  'normal',
      index:    true,
    },
    assignedAdmin: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
    },
    acceptedAt: {
      type:    Date,
      default: null,
    },
    rejectedAt: {
      type:    Date,
      default: null,
    },
    completedAt: {
      type:    Date,
      default: null,
    },

    /* ── Decision tracking ── */
    decisionSource: {
      type:     String,
      enum:     ['in_app', 'phone', 'whatsapp', 'email', 'offline'],
      default:  null,
    },
    decisionAt: {
      type:    Date,
      default: null,
    },
    decisionBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
    },
    decisionNote: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Timeline ── */
    statusHistory: {
      type:    [statusHistorySchema],
      default: [],
    },

    /* ── Admin approval metadata ── */
    adminConfirmed: {
      type:    Boolean,
      default: false,
    },
    adminConfirmedAt: {
      type:    Date,
      default: null,
    },
    adminRejected: {
      type:    Boolean,
      default: false,
    },
    adminRejectedAt: {
      type:    Date,
      default: null,
    },
    rejectionReason: {
      type:    String,
      trim:    true,
      default: '',
    },

    /* ── Admin communication history ── */
    communicationHistory: {
      type:    [{
        sender: {
          type:     mongoose.Schema.Types.ObjectId,
          ref:      'User',
          required: [true, 'Sender is required'],
        },
        recipient: {
          type:     mongoose.Schema.Types.ObjectId,
          ref:      'User',
          required: [true, 'Recipient is required'],
        },
        message: {
          type:     String,
          required: [true, 'Message is required'],
        },
        timestamp: {
          type:     Date,
          default:  Date.now,
        },
        note: {
          type:     String,
          default:  '',
        },
      }],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

/* ── Compound indexes ───────────────────────────────────────────────────── */
rentalRequestSchema.index({ customer: 1, createdAt: -1 });
rentalRequestSchema.index({ listing: 1, startDate: 1, endDate: 1 });
rentalRequestSchema.index({ vehicleOwner: 1, status: 1, createdAt: -1 });
rentalRequestSchema.index({ assignedAdmin: 1, status: 1, createdAt: -1 });
rentalRequestSchema.index({ status: 1, startDate: 1 });

/* ── Virtual: isPending ──────────────────────────────────────────────────── */
rentalRequestSchema.virtual('isPending').get(function () {
  return ['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner'].includes(this.status);
});

/* ── Virtual: isActive ───────────────────────────────────────────────────── */
rentalRequestSchema.virtual('isActive').get(function () {
  return ['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'confirmed'].includes(this.status);
});

/* ── Methods ──────────────────────────────────────────────────────────────── */
rentalRequestSchema.methods.addStatusHistory = function (newStatus, updatedBy, note = '') {
  this.statusHistory.push({
    status: newStatus,
    updatedBy,
    note,
  });
  this.status = newStatus;
};

/* ── toAPIObject for API responses ─────────────────────────────────────────── */
rentalRequestSchema.methods.toAPIObject = function () {
  const obj = this.toObject({ virtuals: true, suppressWarning: true });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

const RentalRequest = mongoose.model('RentalRequest', rentalRequestSchema);

module.exports = RentalRequest;
