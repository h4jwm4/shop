const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    // Get token from header (usually sent as 'Bearer <token>')
    const token = req.header('Authorization');

    // 1. Check if no token is present or is not in the correct format
    if (!token || !token.startsWith('Bearer ')) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }
    
    // Extract token string
    const tokenString = token.replace('Bearer ', '');

    try {
        // 2. Verify token
        const decoded = jwt.verify(tokenString, process.env.JWT_SECRET);
        
        // Attach user information from the token payload to the request object
        req.user = decoded.user;
        
        next(); // Proceed to the next middleware or route handler

    } catch (err) {
        // 3. Handle token expired, invalid signature, or other JWT verification errors
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

module.exports = auth;