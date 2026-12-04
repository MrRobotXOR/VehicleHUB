/**
 * ─────────────────────────────────────────────────────────────
 *  Admin Seed Script
 *  Creates (or resets) the initial admin account.
 *
 *  Usage:
 *    node src/utils/seedAdmin.js
 *
 *  Reads from environment variables:
 *    ADMIN_NAME     – display name (default: "VehicleHub Admin")
 *    ADMIN_EMAIL    – required
 *    ADMIN_PASSWORD – required (must pass password policy)
 *    ADMIN_MOBILE   – required
 *
 *  Run from the backend directory with the .env file present.
 *  Never call this script from the frontend or public endpoints.
 * ─────────────────────────────────────────────────────────────
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('../models/User');

const {
  MONGODB_URI,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  ADMIN_MOBILE,
  ADMIN_NAME = 'VehicleHub Admin',
} = process.env;

const validateEnv = () => {
  const missing = [];
  if (!MONGODB_URI)    missing.push('MONGODB_URI');
  if (!ADMIN_EMAIL)    missing.push('ADMIN_EMAIL');
  if (!ADMIN_PASSWORD) missing.push('ADMIN_PASSWORD');
  if (!ADMIN_MOBILE)   missing.push('ADMIN_MOBILE');

  if (missing.length) {
    console.error(`\n[seedAdmin] Missing required environment variables: ${missing.join(', ')}`);
    console.error('Add them to your .env file and retry.\n');
    process.exit(1);
  }

  if (ADMIN_PASSWORD.length < 8) {
    console.error('[seedAdmin] ADMIN_PASSWORD must be at least 8 characters.');
    process.exit(1);
  }
  if (!/[A-Z]/.test(ADMIN_PASSWORD) || !/[0-9]/.test(ADMIN_PASSWORD)) {
    console.error('[seedAdmin] ADMIN_PASSWORD must contain at least one uppercase letter and one number.');
    process.exit(1);
  }
};

const seed = async () => {
  validateEnv();

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  console.log('[seedAdmin] Connected to MongoDB');

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });

  if (existing) {
    if (existing.role !== 'admin') {
      // Promote existing user to admin
      existing.role = 'admin';
      existing.password = ADMIN_PASSWORD; // triggers pre-save hash
      await existing.save();
      console.log(`[seedAdmin] Existing user ${ADMIN_EMAIL} promoted to admin.`);
    } else {
      // Reset password in case it has changed in env
      existing.password = ADMIN_PASSWORD;
      await existing.save();
      console.log(`[seedAdmin] Admin account ${ADMIN_EMAIL} password refreshed.`);
    }
  } else {
    await User.create({
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      mobile:   ADMIN_MOBILE,
      password: ADMIN_PASSWORD,
      role:     'admin',
    });
    console.log(`[seedAdmin] Admin account created for ${ADMIN_EMAIL}`);
  }

  await mongoose.disconnect();
  console.log('[seedAdmin] Done.\n');
};

seed().catch((err) => {
  console.error('[seedAdmin] Fatal error:', err.message);
  process.exit(1);
});
