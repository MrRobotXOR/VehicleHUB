const mongoose = require('mongoose');

const ACTIVITY_TYPES = [
  'listing_approved',
  'listing_rejected',
  'listing_sold',
  'listing_unavailable',
  'listing_deleted',
  'user_suspended',
  'user_reactivated',
];

const activitySchema = new mongoose.Schema(
  {
    admin: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Admin is required'],
    },
    action: {
      type:     String,
      enum:     ACTIVITY_TYPES,
      required: [true, 'Action type is required'],
    },
    targetType: {
      type:     String,
      enum:     ['listing', 'user'],
      required: [true, 'Target type is required'],
    },
    targetId: {
      type:     mongoose.Schema.Types.ObjectId,
      required: [true, 'Target ID is required'],
    },
    description: {
      type:     String,
      required: [true, 'Description is required'],
      trim:     true,
    },
  },
  {
    timestamps: true,
  }
);

activitySchema.index({ admin: 1, createdAt: -1 });
activitySchema.index({ targetType: 1, targetId: 1 });
activitySchema.index({ createdAt: -1 });

/* ── toAPIObject for API responses ─────────────────────────────────────────── */
activitySchema.methods.toAPIObject = function () {
  const obj = this.toObject({ virtuals: true, suppressWarning: true });
  obj.id = obj._id.toString();
  delete obj._id;
  return obj;
};

const ActivityLog = mongoose.model('ActivityLog', activitySchema);

module.exports = ActivityLog;
