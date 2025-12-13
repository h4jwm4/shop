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


afterEach(async () => {
    // Ensure you use the model to clear data
    await User.deleteMany({});
});