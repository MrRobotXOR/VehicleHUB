const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'enquiry_created',
  'enquiry_status_changed',
  'enquiry_assigned',
  'admin_message_to_customer',
  'admin_message_to_owner',
  'internal_note',
  'rental_request_created',
  'rental_request_submitted',
  'rental_request_approved',
  'rental_request_rejected',
  'rental_request_conflict',
  'rental_request_completed',
  'rental_request_cancelled',
  'rental_request_accepted_by_owner',
  'rental_request_rejected_by_owner',
  'rental_request_changes_requested',
  'rental_request_admin_message',
  'rental_request_confirmed',
];

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Recipient is required'],
      index:    true,
    },
    type: {
      type:     String,
      enum:     NOTIFICATION_TYPES,
      required: [true, 'Notification type is required'],
    },
    title: {
      type:     String,
      required: [true, 'Title is required'],
      trim:     true,
    },
    message: {
      type:     String,
      required: [true, 'Message is required'],
      trim:     true,
      maxlength: [1000, 'Message must be 1000 characters or fewer'],
    },
    relatedEnquiry: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Enquiry',
      index:    true,
    },
    relatedRentalRequest: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'RentalRequest',
      index:    true,
    },
    read: {
      type:    Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.index({ recipient: 1, read: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ relatedRentalRequest: 1, createdAt: -1 });

/* ── toAPIObject for API responses ─────────────────────────────────────────── */
notificationSchema.methods.toAPIObject = function () {
  const obj = this.toObject({ virtuals: true, suppressWarning: true });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
