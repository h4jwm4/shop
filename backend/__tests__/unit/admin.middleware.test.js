// backend/__tests__/unit/admin.middleware.test.js
const adminMiddleware = require('../../src/middleware/admin.middleware');

// Mock Express objects (request, response, next)
const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnThis();
    res.json = jest.fn().mockReturnThis();
    return res;
};
// Reset mockNext before each test to ensure isolation
let mockNext; 

describe('Admin Middleware', () => {
    // Reset mockNext for a clean slate in each test
    beforeEach(() => {
        mockNext = jest.fn();
    });

    // --- Test 1: GREEN (Regular User Denied) ---
    it('should return 403 Forbidden if the user is NOT an admin', () => {
        // 💡 FIX: Define req and res here
        const req = {
            user: { id: 'user123', isAdmin: false } 
        };
        const res = mockResponse();

        adminMiddleware(req, res, mockNext);

        expect(res.status).toHaveBeenCalledWith(403); 
        expect(res.json).toHaveBeenCalledWith({ msg: 'Forbidden: Admin access required.' });
        expect(mockNext).not.toHaveBeenCalled(); 
    });

    // --- Test 2: GREEN (No User Defined) ---
    it('should return 401 Unauthorized if no user object exists on the request', () => {
        // 💡 FIX: Define req and res here
        const req = {
            user: undefined // Explicitly undefined user
        };
        const res = mockResponse();

        adminMiddleware(req, res, mockNext);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ msg: 'Unauthorized: User authentication required.' });
        expect(mockNext).not.toHaveBeenCalled();
    });

    // --- Test 3: GREEN (Admin User Allowed) ---
    it('should call next() if the user IS an admin', () => {
        // 💡 FIX: Define req and res here
        const req = {
            user: { id: 'admin123', isAdmin: true } 
        };
        const res = mockResponse();

        adminMiddleware(req, res, mockNext);

        expect(mockNext).toHaveBeenCalledTimes(1);
        expect(res.status).not.toHaveBeenCalled(); 
    });
});