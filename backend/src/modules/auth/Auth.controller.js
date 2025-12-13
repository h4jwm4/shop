// backend/src/modules/auth/Auth.controller.js
const authService = require('./Auth.service');

const register = async (req, res) => {
    const { email, password } = req.body;

    // Basic validation check
    if (!email || !password) {
        return res.status(400).json({ msg: 'Please enter all required fields.' });
    }

    try {
        const user = await authService.registerUser(email, password);
        
        // Exclude password from the response for security
        const userResponse = { 
            id: user._id, 
            email: user.email, 
            isAdmin: user.isAdmin 
        };

        // Return 201 Created status
        res.status(201).json({ 
            msg: 'User registered successfully.', 
            user: userResponse
        });

    } catch (error) {
        // Handle the specific 'User already exists' error (400) or general errors (500)
        if (error.statusCode === 400) {
            return res.status(400).json({ msg: error.message });
        }
        console.error(error.message);
        res.status(500).send('Server error.');
    }
};

module.exports = {
    register
};