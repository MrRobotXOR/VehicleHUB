const { registerUser, loginUser, getMe, updateProfile } = require('../services/authService');

/**
 * POST /api/v1/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, mobile, password } = req.body;
    const { user, token } = await registerUser({ name, email, mobile, password });

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser({ email, password });

    res.status(200).json({
      success: true,
      message: 'Signed in successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/auth/me
 * Protected — requires valid Bearer token.
 */
const me = async (req, res, next) => {
  try {
    // req.user is set by the protect middleware
    const user = await getMe(req.user.id);

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/auth/me
 * Protected — update own profile (name, mobile only).
 */
const patchMe = async (req, res, next) => {
  try {
    const { name, mobile } = req.body;
    const user = await updateProfile(req.user.id, { name, mobile });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/auth/logout
 * With stateless JWTs the token is discarded client-side.
 * This endpoint confirms the action and can later be extended to a denylist.
 */
const logout = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Signed out successfully',
  });
};

module.exports = { register, login, me, patchMe, logout };
