// backend/src/modules/sweet/Sweet.controller.js
const sweetService = require('./Sweet.service');

const createSweet = async (req, res) => {
    try {
        const sweet = await sweetService.createSweet(req.body);
        
        res.status(201).json({
            msg: 'Sweet created successfully.',
            sweet: sweet
        });

    } catch (error) {
        console.error(error.message);
        // Handle Mongoose validation errors (e.g., missing required fields, unique constraint)
        if (error.name === 'ValidationError') {
            return res.status(400).json({ msg: error.message });
        }
        res.status(500).send('Server error.');
    }
};

const getSweets = async (req, res) => {
    try {
        const sweets = await sweetService.getSweets();
        
        // Return 200 OK with the array of sweets
        // Note: Express automatically handles sending JSON array
        res.status(200).json(sweets);

    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};

module.exports = {
    createSweet,
    getSweets
    // Other controller functions will go here
};