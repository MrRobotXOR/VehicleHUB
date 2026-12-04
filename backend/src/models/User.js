const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Full name is required'],
      trim:      true,
      minlength: [2,  'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be 80 characters or fewer'],
    },

    email: {
      type:     String,
      required: [true, 'Email address is required'],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'],
    },

    mobile: {
      type:     String,
      required: [true, 'Mobile number is required'],
      trim:     true,
      match:    [/^[+\d\s\-()\\.]{7,20}$/, 'Please enter a valid mobile number'],
    },

    password: {
      type:      String,
      required:  [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select:    false,   // never returned in queries by default
    },

    role: {
      type:    String,
      enum:    { values: ['user', 'admin'], message: 'Role must be either user or admin' },
      default: 'user',
    },

    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

/* ─────────────────────────────────────────────────────────────────────────
 * Pre-save: hash the password whenever it is new or modified.
 *
 * Mongoose 9 passes `next` as a Kareem context object, NOT a plain function.
 * Using the callback form of bcrypt.hash() (bcrypt.hash(pw, rounds, cb))
 * fires its callback asynchronously — after Kareem has already advanced,
 * which makes `next` unusable.
 *
 * Fix: return a Promise from the hook so Mongoose waits for it to settle.
 * bcrypt.hash() without a callback returns a Promise; we await that directly.
 * ───────────────────────────────────────────────────────────────────────── */
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  // bcrypt.hash(data, saltOrRounds) — called with 2 args returns a Promise
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

/* ── comparePassword ────────────────────────────────────────────────────── */
userSchema.methods.comparePassword = function (candidatePassword) {
  // bcrypt.compare also returns a Promise when called without a callback
  return bcrypt.compare(candidatePassword, this.password);
};

/* ── toSafeObject — strips the password hash before returning to callers ── */
userSchema.methods.toSafeObject = function () {
  return {
    id:        this._id,
    name:      this.name,
    email:     this.email,
    mobile:    this.mobile,
    role:      this.role,
    isActive:  this.isActive,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

module.exports = User;
