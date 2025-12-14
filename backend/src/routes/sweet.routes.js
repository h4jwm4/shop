// backend/src/routes/sweet.routes.js
const express = require('express');
const router = express.Router();
const sweetController = require('../modules/sweet/Sweet.controller');
const authMiddleware = require('../middleware/auth.middleware');
const adminMiddleware = require('../middleware/admin.middleware');

// @route   GET /api/sweets
// @desc    Get all sweet products
// @access  Public
router.get('/', sweetController.getSweets);

// @route   GET /api/sweets/:id
// @desc    Get a single sweet product by ID
// @access  Public
router.get('/:id', sweetController.getSweetById);

// @route   POST /api/sweets
// @desc    Create a new sweet product
// @access  Private/Admin
router.post('/', authMiddleware, adminMiddleware, sweetController.createSweet);


// @route   PUT /api/sweets/:id
// @desc    Update an existing sweet product
// @access  Private/Admin
router.put('/:id', authMiddleware, adminMiddleware, sweetController.updateSweet);

// @route   DELETE /api/sweets/:id
// @desc    Delete a sweet product
// @access  Private/Admin
router.delete('/:id', authMiddleware, adminMiddleware, sweetController.deleteSweet);

// @route   POST /api/sweets/:id/purchase
// @desc    Purchase a sweet (decrease inventory)
// @access  Private
router.post('/:id/purchase', authMiddleware, sweetController.purchaseSweet);

// @route   POST /api/sweets/:id/restock <-- NEW ADMIN RESTOCK ROUTE
// @desc    Restock a sweet (increase inventory)
// @access  Private/Admin
router.post('/:id/restock', authMiddleware, adminMiddleware, sweetController.restockSweet);

module.exports = router;