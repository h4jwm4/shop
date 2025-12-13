// backend/src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../modules/auth/Auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authController.register);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', authController.login);

// @route   GET /api/auth/test
// @desc    Test protected route
// @access  Private (Requires JWT)
router.get('/test', authMiddleware, (req, res) => {
    res.status(200).json({ msg: 'Access granted', user: req.user });
});

module.exports = router;