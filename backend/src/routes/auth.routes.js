// backend/src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../modules/auth/Auth.controller');

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authController.register);

module.exports = router;