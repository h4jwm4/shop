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

module.exports = {
    createSweet,
    // Other CRUD operations will go here (getSweets, updateSweet, deleteSweet)
};