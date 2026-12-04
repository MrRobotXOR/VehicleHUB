const {
  getAllUsers,
  getUserDetails,
  suspendUser,
  reactivateUser,
} = require('../services/listingAdminService');

/**
 * GET /api/v1/admin/users
 * Get all users with pagination and filters.
 */
const getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, role, isActive } = req.query;
    const result = await getAllUsers({
      page:        parseInt(page, 10),
      limit:       parseInt(limit, 10),
      q,
      role,
      isActive,
    });
    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/users/:id
 * Get user details (admin only).
 */
const getById = async (req, res, next) => {
  try {
    const user = await getUserDetails(req.params.id);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/users/:id/suspend
 * Suspend a user account.
 */
const suspend = async (req, res, next) => {
  try {
    const user = await suspendUser(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'User suspended successfully.',
      data:    { user },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/admin/users/:id/reactivate
 * Reactivate a suspended user account.
 */
const reactivate = async (req, res, next) => {
  try {
    const user = await reactivateUser(req.params.id, req.user.id);
    res.status(200).json({
      success: true,
      message: 'User reactivated successfully.',
      data:    { user },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAll,
  getById,
  suspend,
  reactivate,
};
