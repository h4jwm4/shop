// backend/src/modules/sweet/Sweet.model.js
const mongoose = require('mongoose');

const SweetSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 100
    },
    description: {
        type: String,
        required: true,
        maxlength: 500
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    imageUrl: {
        type: String,
        required: false,
        default: 'no-image.jpg'
    },
    category: {
        type: String,
        required: true,
        enum: ['Chocolate', 'Candy', 'Pastry', 'Gummy'] // Example categories
    },
    countInStock: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Sweet', SweetSchema);