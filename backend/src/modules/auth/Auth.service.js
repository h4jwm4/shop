// backend/src/modules/auth/Auth.service.js
const User = require('./User.model');

/**
 * Registers a new user.
 * @param {string} email - User's email.
 * @param {string} password - User's password.
 * @returns {User} The newly created user document.
 * @throws {Error} If user already exists.
 */
const registerUser = async (email, password) => {
    // 1. Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
        // Throw an error that the controller can catch and turn into a 400
        const error = new Error('User already exists.');
        error.statusCode = 400; // Custom error code for handling
        throw error;
    }

    // 2. Create the new user. The password hashing happens automatically via the pre-save hook.
    user = new User({ email, password });
    await user.save();

    return user;
};

module.exports = {
    registerUser
};