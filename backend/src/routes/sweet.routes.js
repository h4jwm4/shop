// backend/src/routes/sweet.routes.js
const express = require('express');
const router = express.Router();
const sweetController = require('../modules/sweet/Sweet.controller');
const authMiddleware = require('../middleware/auth.middleware');
const adminMiddleware = require('../middleware/admin.middleware');

// @route   POST /api/sweets
// @desc    Create a new sweet product
// @access  Private/Admin
router.post('/', authMiddleware, adminMiddleware, sweetController.createSweet);

// @route   GET /api/sweets
// @desc    Get all sweet products
// @access  Public
router.get('/', sweetController.getSweets);

module.exports = router;