// backend/src/modules/auth/Auth.service.js
const User = require('./User.model');
const jwt = require('jsonwebtoken');

// Load JWT_SECRET from environment variables
const jwtSecret = process.env.JWT_SECRET; 
const jwtExpiresIn = '1h'; // Token expiration time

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

/**
 * Logs in a user, verifies credentials, and generates a JWT.
 * @param {string} email - User's email.
 * @param {string} password - User's password.
 * @returns {string} The generated JWT token.
 * @throws {Error} If credentials are invalid.
 */
const loginUser = async (email, password) => {
    // 1. Find the user
    const user = await User.findOne({ email });

    if (!user) {
        // User not found
        const error = new Error('Invalid credentials.');
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    // 2. Compare the password hash (using the method defined in the model)
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        // Password does not match
        const error = new Error('Invalid credentials.');
        error.statusCode = 401; // Unauthorized
        throw error;
    }

    // 3. Generate JWT Payload (Include the user ID for identification)
    const payload = {
        user: {
            id: user.id, // Mongoose virtual getter 'id' for _id
            isAdmin: user.isAdmin
        }
    };

    // 4. Sign the token
    return jwt.sign(
        payload,
        jwtSecret,
        { expiresIn: jwtExpiresIn }
    );
};

module.exports = {
    registerUser,
    loginUser // Export the new function
};