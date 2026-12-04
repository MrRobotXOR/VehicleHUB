const express = require('express');
const { register, login, me, patchMe, logout } = require('../controllers/authController');
const { protect } = require('../middleware/authenticate');
const { registerRules, loginRules, updateProfileRules } = require('../validators/authValidators');

const router = express.Router();

// Public routes
router.post('/register', registerRules, register);
router.post('/login',    loginRules,    login);

// Protected routes (require valid JWT)
router.get('/me',    protect, me);
router.patch('/me',  protect, updateProfileRules, patchMe);
router.post('/logout', protect, logout);

module.exports = router;
