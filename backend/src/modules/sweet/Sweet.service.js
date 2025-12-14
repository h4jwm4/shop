// backend/src/modules/sweet/Sweet.service.js
const Sweet = require('./Sweet.model');

/**
 * Creates a new sweet product in the database.
 * @param {object} sweetData - Data for the new sweet.
 * @returns {Sweet} The created sweet document.
 */
const createSweet = async (sweetData) => {
    const sweet = new Sweet(sweetData);
    await sweet.save();
    return sweet;
};

/**
 * Retrieves all sweet products from the database.
 * @returns {Array<Sweet>} List of all sweet documents.
 */
const getSweets = async () => {
    // Simply find all documents in the collection
    const sweets = await Sweet.find({});
    return sweets;
};

/**
 * Retrieves a single sweet product by ID.
 * @param {string} id - The MongoDB ID of the sweet.
 * @returns {Sweet | null} The sweet document or null if not found.
 */
const getSweetById = async (id) => {
    // Mongoose handles checking if the ID is valid before searching
    const sweet = await Sweet.findById(id);
    return sweet;
};

/**
 * Updates an existing sweet product by ID.
 * @param {string} id - The MongoDB ID of the sweet.
 * @param {object} updateData - Data to update the sweet with.
 * @returns {Sweet | null} The updated sweet document or null if not found.
 */
const updateSweet = async (id, updateData) => {
    // findByIdAndUpdate:
    // { new: true } returns the document AFTER the update is applied.
    // { runValidators: true } runs Mongoose schema validators on the update.
    const sweet = await Sweet.findByIdAndUpdate(
        id,
        { $set: updateData }, // Use $set to only update provided fields
        { new: true, runValidators: true } 
    );
    return sweet;
};

/**
 * Deletes a sweet product by ID.
 * @param {string} id - The MongoDB ID of the sweet.
 * @returns {Sweet | null} The deleted sweet document or null if not found.
 */
const deleteSweet = async (id) => {
    // findByIdAndDelete returns the document before it was deleted, or null if not found
    const sweet = await Sweet.findByIdAndDelete(id);
    return sweet;
};

/**
 * Decreases the stock count of a sweet product (simulates a purchase).
 * @param {string} id - The MongoDB ID of the sweet.
 * @param {number} qty - The quantity to purchase (must be positive).
 * @returns {Sweet | null} The updated sweet document, or null if not found/out of stock.
 */
const purchaseSweet = async (id, qty) => {
    const sweet = await Sweet.findById(id);

    if (sweet) {
        // 1. Check for sufficient stock
        if (sweet.countInStock < qty) {
            // Throw a specific error to be caught by the controller as a 400
            throw new Error('Insufficient stock for purchase.'); 
        }

        // 2. Update stock
        sweet.countInStock -= qty;

        const updatedSweet = await sweet.save();
        return updatedSweet;
    }
    
    return null;
};

/**
 * Increases the stock count of a sweet product (simulates a restock).
 * @param {string} id - The MongoDB ID of the sweet.
 * @param {number} qty - The quantity to restock.
 * @returns {Sweet | null} The updated sweet document, or null if not found.
 */
const restockSweet = async (id, qty) => {
    const sweet = await Sweet.findById(id);

    if (sweet) {
        // Update stock (Add the restock quantity)
        sweet.countInStock += qty;

        const updatedSweet = await sweet.save();
        return updatedSweet;
    }
    
    return null;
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
