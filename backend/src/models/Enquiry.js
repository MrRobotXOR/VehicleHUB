const mongoose = require('mongoose');

const ENQUIRY_STATUSES = [
  'new',
  'in_progress',
  'waiting_for_owner',
  'waiting_for_customer',
  'interested',
  'negotiation',
  'completed',
  'rejected',
  'cancelled',
];

const ENQUIRY_PRIORITIES = ['low', 'normal', 'high'];
const CONTACT_METHODS = ['email', 'phone', 'whatsapp', 'sms'];

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type:     String,
      enum:     ENQUIRY_STATUSES,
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

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Sender is required'],
    },
    recipientType: {
      type:     String,
      enum:     ['customer', 'owner', 'internal'],
      required: [true, 'Recipient type is required'],
    },
    content: {
      type:     String,
      trim:     true,
      required: [true, 'Message content is required'],
      maxlength: [5000, 'Message must be 5000 characters or fewer'],
    },
    channel: {
      type:     String,
      enum:     ['in_app', 'email', 'phone', 'offline', 'internal'],
      required: [true, 'Channel is required'],
    },
    sentAt: {
      type:     Date,
      default:  Date.now,
    },
  },
  { _id: true }
);

const enquirySchema = new mongoose.Schema(
  {
    /* ── Customer Information ── */
    customer: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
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
    preferredContactMethod: {
      type:     String,
      enum:     CONTACT_METHODS,
      default:  'email',
    },

    /* ── Vehicle Information ── */
    vehicle: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Listing',
      required: [true, 'Vehicle is required'],
      index:    true,
    },
    vehicleOwner: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Vehicle owner is required'],
    },
    enquiryType: {
      type:     String,
      enum:     ['buy', 'rent'],
      required: [true, 'Enquiry type is required'],
    },

    /* ── Enquiry Details ── */
    message: {
      type:      String,
      trim:      true,
      required:  [true, 'Message is required'],
      maxlength: [3000, 'Message must be 3000 characters or fewer'],
    },
    preferredStartDate: {
      type:    Date,
      default: null,
    },
    preferredEndDate: {
      type:    Date,
      default: null,
    },

    /* ── Status and Priority ── */
    status: {
      type:     String,
      enum:     ENQUIRY_STATUSES,
      default:  'new',
      index:    true,
    },
    priority: {
      type:     String,
      enum:     ENQUIRY_PRIORITIES,
      default:  'normal',
      index:    true,
    },
    assignedAdmin: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      default:  null,
    },
    lastMessageAt: {
      type:     Date,
      default:  Date.now,
    },

    /* ── Timeline ── */
    statusHistory: {
      type:    [statusHistorySchema],
      default: [],
    },
    messages: {
      type:    [messageSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

/* ── Indexes for search and sorting ───────────────────────────────────────── */
enquirySchema.index({ customer: 1, createdAt: -1 });
enquirySchema.index({ vehicle: 1, createdAt: -1 });
enquirySchema.index({ vehicleOwner: 1, status: 1, createdAt: -1 });
enquirySchema.index({ assignedAdmin: 1, status: 1, createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ priority: 1, createdAt: -1 });

/* ── Virtuals ─────────────────────────────────────────────────────────────── */
enquirySchema.virtual('isResolved').get(function () {
  return ['completed', 'rejected', 'cancelled'].includes(this.status);
});

/* ── Methods ──────────────────────────────────────────────────────────────── */
enquirySchema.methods.addStatusHistory = function (newStatus, updatedBy, note = '') {
  this.statusHistory.push({
    status: newStatus,
    updatedBy,
    note,
  });
  this.status = newStatus;
};

enquirySchema.methods.addMessage = function (sender, recipientType, content, channel) {
  this.messages.push({
    sender,
    recipientType,
    content,
    channel,
  });
  this.lastMessageAt = new Date();
};

/* ── toAPIObject for API responses ─────────────────────────────────────────── */
enquirySchema.methods.toAPIObject = function () {
  const obj = this.toObject({ virtuals: true });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

const Enquiry = mongoose.model('Enquiry', enquirySchema);

module.exports = Enquiry;
