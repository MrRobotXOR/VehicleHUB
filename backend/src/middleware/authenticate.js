const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verifies the Bearer token and attaches req.user.
 * Returns 401 for missing/invalid/expired tokens.
 */
const protect = async (req, res, next) => {
  try {
    // 1. Extract token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify signature and expiration
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      const message =
        jwtErr.name === 'TokenExpiredError'
          ? 'Your session has expired. Please sign in again.'
          : 'Invalid authentication token.';
      return res.status(401).json({ success: false, message });
    }

    // 3. Check user still exists and is active
    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account not found or has been suspended.',
      });
    }

    // 4. Attach safe user object and role context to request
    const userSafe = user.toSafeObject();
    req.user = userSafe;
    req.customerId = userSafe.id;
    req.ownerId = userSafe.id;
    req.adminId = userSafe.id;
    req.userRole = userSafe.role;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Restricts a route to admin users only.
 * Must be used AFTER protect.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    });
  }
  next();
};

module.exports = { protect, requireAdmin };
