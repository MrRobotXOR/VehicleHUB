const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'enquiry_created',
  'enquiry_status_changed',
  'enquiry_assigned',
  'admin_message_to_customer',
  'admin_message_to_owner',
  'internal_note',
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

/* ── toObject for API responses ───────────────────────────────────────────── */
notificationSchema.methods.toObject = function () {
  const obj = this.toObject({ virtuals: true });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
