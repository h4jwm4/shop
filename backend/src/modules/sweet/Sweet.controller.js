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

const getSweetById = async (req, res) => {
    try {
        const sweet = await sweetService.getSweetById(req.params.id);

        if (!sweet) {
            // Sweet not found with that ID
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        // Return 200 OK with the single sweet
        res.status(200).json(sweet);

    } catch (error) {
        // This catches errors like invalid ObjectId format (Mongoose CastError)
        if (error.kind === 'ObjectId') {
             return res.status(404).json({ msg: 'Sweet not found.' });
        }
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};

const updateSweet = async (req, res) => {
    try {
        const sweet = await sweetService.updateSweet(req.params.id, req.body);

        if (!sweet) {
            // Sweet not found with that ID
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        res.status(200).json({
            msg: 'Sweet updated successfully.',
            sweet: sweet
        });

    } catch (error) {
        console.error(error.message);
        
        // Handle Mongoose validation errors (e.g., trying to set price to a negative number)
        if (error.name === 'ValidationError') {
            return res.status(400).json({ msg: error.message });
        }
        // Handle Mongoose CastError (invalid ID format)
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        res.status(500).send('Server error.');
    }
};

const deleteSweet = async (req, res) => {
    try {
        const sweet = await sweetService.deleteSweet(req.params.id);

        if (!sweet) {
            // Sweet not found with that ID
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        res.status(200).json({
            msg: 'Sweet deleted successfully.',
            sweet: sweet // Return the deleted document (optional, but good practice)
        });

    } catch (error) {
        // Handle Mongoose CastError (invalid ID format)
        if (error.kind === 'ObjectId') {
             return res.status(404).json({ msg: 'Sweet not found.' });
        }
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};

const purchaseSweet = async (req, res) => {
    try {
        const sweetId = req.params.id;
        const { qty } = req.body;

        if (!qty || typeof qty !== 'number' || qty <= 0) {
            return res.status(400).json({ msg: 'Invalid purchase quantity.' });
        }
        
        const sweet = await sweetService.purchaseSweet(sweetId, qty);

        if (!sweet) {
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        res.status(200).json({
            msg: `Successfully purchased ${qty} units. New stock: ${sweet.countInStock}`,
            sweet: sweet
        });

    } catch (error) {
        // Catch the specific error thrown by the service if out of stock
        if (error.message === 'Insufficient stock for purchase.') {
             return res.status(400).json({ msg: error.message });
        }
        // Handle Mongoose CastError (invalid ID format)
        if (error.kind === 'ObjectId') {
             return res.status(404).json({ msg: 'Sweet not found.' });
        }
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};


const restockSweet = async (req, res) => {
    try {
        const sweetId = req.params.id;
        const { qty } = req.body;

        if (!qty || typeof qty !== 'number' || qty <= 0) {
            return res.status(400).json({ msg: 'Invalid restock quantity.' });
        }
        
        const sweet = await sweetService.restockSweet(sweetId, qty);

        if (!sweet) {
            return res.status(404).json({ msg: 'Sweet not found.' });
        }
        
        res.status(200).json({
            msg: `Successfully restocked ${qty} units. New stock: ${sweet.countInStock}`,
            sweet: sweet
        });

    } catch (error) {
        // Handle Mongoose CastError (invalid ID format)
        if (error.kind === 'ObjectId') {
             return res.status(404).json({ msg: 'Sweet not found.' });
        }
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};

module.exports = {
    createSweet,
    getSweets,
    getSweetById, 
    updateSweet,
    deleteSweet,
    purchaseSweet,
    restockSweet
};