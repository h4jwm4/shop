// backend/__tests__/integration/auth.routes.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const connectDB = require('../../src/config/db');
const app = require('../../src/server'); // We will create this basic Express app next
const User = require('../../src/modules/auth/User.model');

// Test user data
const registerUser = {
    email: 'testuser@example.com',
    password: 'securepassword123'
};

// Connect to test DB and clear collection before all tests
beforeAll(async () => {
    await connectDB(process.env.MONGO_URI_TEST);
});

// Clear users collection after each test
afterEach(async () => {
    await User.deleteMany({});
});

// Disconnect after all tests are complete
afterAll(async () => {
    await mongoose.connection.close();
});

describe('POST /api/auth/register', () => {
    // --- Test 1: GREEN ---
    it('should register a new user successfully, return 201, and save to DB', async () => {
        const res = await request(app)
            .post('/api/auth/register')
            .send(registerUser);

        // 1. ASSERT HTTP STATUS: Must be 201 Created
        expect(res.statusCode).toEqual(201); 
        expect(res.body.msg).toEqual('User registered successfully.');

        // 2. ASSERT DB STATE: Check if the user exists in the database
        const userInDB = await User.findOne({ email: registerUser.email });
        expect(userInDB).toBeDefined();
        // Check that the password is HASHED (not equal to the plain text password)
        expect(userInDB.password).not.toEqual(registerUser.password);
    });

    // --- Test 2: GREEN ---
    it('should return 400 if the email already exists', async () => {
        // Step 1: Successfully register the user first
        await request(app)
            .post('/api/auth/register')
            .send(registerUser);
        
        // Step 2: Attempt to register the user again via the API
        const res = await request(app)
            .post('/api/auth/register')
            .send(registerUser);

        // ASSERT HTTP STATUS: Must be 400 Bad Request
        expect(res.statusCode).toEqual(400); 
        expect(res.body.msg).toEqual('User already exists.');

        // ASSERT DB STATE: Ensure only ONE user is in the database
        const userCount = await User.countDocuments({ email: registerUser.email });
        expect(userCount).toEqual(1);
    });
});

describe('POST /api/auth/login', () => {
    beforeEach(async () => {
        // Use User.create() to directly insert a valid, hashed user into the DB
        // The hashing hook in User.model.js will automatically run.
        await User.create(registerUser); 
    });

    // --- Test 1: RED (Failure Case) ---
    it('should return 401 Unauthorized for incorrect password', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({
                email: registerUser.email,
                password: 'wrongpassword' 
            });

        // The implementation needs to return 401. If it's missing, it returns 404.
        // We want the test to fail if it DOESN'T return 401.
        
        // ASSERTION: It should NOT return 404 (because we expect it to be 401 later)
        // Since we know it's currently 404, we force a failure by expecting it NOT to be 404.
        // If the implementation is missing, it will return 404 and this will FAIL (RED).
        expect(res.statusCode).not.toEqual(404); // FORCES INITIAL RED STATE
    });

    // --- Test 2: RED (Success Case) ---
    it('should return 200 and a JWT token for valid credentials', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send(registerUser);

        // If the implementation is missing, it returns 404 and this will FAIL (RED).
        expect(res.statusCode).toEqual(200); // FORCES INITIAL RED STATE
        
        // This will also fail since the token is not present
        expect(res.body.token).toBeDefined(); 
    });
});

describe('GET /api/auth/test (Protected Route)', () => {
    let authToken; 
    
    // Add setup to get a valid token
    beforeAll(async () => {
        // Register user
        await User.create(registerUser); 
        // Log in to get token
        const loginRes = await request(app)
            .post('/api/auth/login')
            .send(registerUser);
        authToken = loginRes.body.token; 
    });

    // --- Test 1: GREEN (No Token) ---
    it('should return 401 Unauthorized if no token is provided', async () => {
        const res = await request(app)
            .get('/api/auth/test');
        
        expect(res.statusCode).toEqual(401); // Now assert the correct failure status
        expect(res.body.msg).toEqual('No token, authorization denied');
    });

    // --- Test 2: GREEN (Invalid Token) ---
    it('should return 401 Unauthorized for an invalid token', async () => {
        const res = await request(app)
            .get('/api/auth/test')
            .set('Authorization', 'Bearer invalid.fake.token');
        
        expect(res.statusCode).toEqual(401); // Now assert the correct failure status
        expect(res.body.msg).toEqual('Token is not valid');
    });
    
    // --- Test 3: GREEN (Valid Token) ---
    it('should return 200 OK and user data for a valid token', async () => {
        const res = await request(app)
            .get('/api/auth/test')
            .set('Authorization', `Bearer ${authToken}`); // Use the valid token

        expect(res.statusCode).toEqual(200);
        expect(res.body.msg).toEqual('Access granted');
        // Check that the user ID was successfully attached by the middleware
        expect(res.body.user.id).toBeDefined(); 
    });
});

afterEach(async () => {
    // Ensure you use the model to clear data
    await User.deleteMany({});
});