// backend/src/middleware/admin.middleware.js
const admin = (req, res, next) => {
    // Check if the auth middleware successfully attached a user
    if (!req.user) {
        // This usually means JWT middleware failed, but is a safe check
        return res.status(401).json({ msg: 'Unauthorized: User authentication required.' });
    }
    
    // Check if the user is an admin
    if (req.user.isAdmin === true) {
        next(); // User is an admin, proceed to the route handler
    } else {
        // User is authenticated but does not have the required role
        res.status(403).json({ msg: 'Forbidden: Admin access required.' });
    }
};

module.exports = admin;