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

module.exports = {
    createSweet,
    getSweets,
    getSweetById, 
};
