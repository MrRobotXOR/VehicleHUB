const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Sign a JWT for a given user id.
 */
const signToken = (userId) => {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Register a new user.
 * Throws an error (with statusCode) for validation failures.
 */
const registerUser = async ({ name, email, mobile, password }) => {
  // Check for duplicate email (case-insensitive — schema lowercases automatically)
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    const err = new Error('An account with this email address already exists');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, mobile, password });
  const token = signToken(user._id);

  return { user: user.toSafeObject(), token };
};

/**
 * Authenticate a user with email + password.
 */
const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    const err = new Error('Email and password are required');
    err.statusCode = 400;
    throw err;
  }

  // Explicitly select password (it has select:false in the schema)
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user) {
    // Generic message — don't reveal whether email exists
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  if (!user.isActive) {
    const err = new Error('This account has been suspended. Please contact support.');
    err.statusCode = 403;
    throw err;
  }

  const passwordMatch = await user.comparePassword(password);
  if (!passwordMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken(user._id);

  return { user: user.toSafeObject(), token };
};

/**
 * Fetch the current authenticated user by id.
 */
const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user.toSafeObject();
};

/**
 * Update basic profile fields (name, mobile).
 */
const updateProfile = async (userId, { name, mobile }) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { name, mobile },
    { new: true, runValidators: true }
  );
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  return user.toSafeObject();
};

module.exports = { signToken, registerUser, loginUser, getMe, updateProfile };
