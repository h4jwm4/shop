// backend/__tests__/integration/sweet.routes.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const connectDB = require('../../src/config/db');
const app = require('../../src/server'); 
const Sweet = require('../../src/modules/sweet/Sweet.model');
const User = require('../../src/modules/auth/User.model');

// --- Test Data ---
const testSweet = {
    name: 'Strawberry Delight',
    description: 'Fresh strawberry gummy bears.',
    price: 5.99,
    category: 'Gummy',
    countInStock: 50
};

const adminUser = {
    email: 'admin@test.com',
    password: 'adminpassword',
    isAdmin: true
};

const regularUser = {
    email: 'regular@test.com',
    password: 'regularpassword',
    isAdmin: false
};
// --- Global Test Setup ---

let adminToken;
let regularToken;

beforeAll(async () => {
    await connectDB(process.env.MONGO_URI_TEST);

    // 1. Create Admin User
    await User.create(adminUser);
    const adminLogin = await request(app).post('/api/auth/login').send(adminUser);
    adminToken = adminLogin.body.token;

    // 2. Create Regular User
    await User.create(regularUser);
    const regularLogin = await request(app).post('/api/auth/login').send(regularUser);
    regularToken = regularLogin.body.token;
}, 10000);

afterEach(async () => {
    await Sweet.deleteMany({}); // Clear sweets between tests
});

afterAll(async () => {
    await User.deleteMany({}); // Cleanup users
    await mongoose.connection.close();
});

// ------------------------------------------------------------------

describe('POST /api/sweets (Create Sweet)', () => {

    // --- Test 1: GREEN (Non-Admin Forbidden) ---
    it('should return 403 Forbidden for a regular user', async () => {
        const res = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${regularToken}`)
            .send(testSweet);

        // Assert 403 Forbidden
        expect(res.statusCode).toEqual(403); 
        expect(res.body.msg).toEqual('Forbidden: Admin access required.');
    });

    // --- Test 2: GREEN (Admin Success) ---
    it('should return 201 Created for an admin user', async () => {
        const res = await request(app)
            .post('/api/sweets')
            .set('Authorization', `Bearer ${adminToken}`)
            .send(testSweet);
        
        // Assert 201 Created
        expect(res.statusCode).toEqual(201); 
        expect(res.body.msg).toEqual('Sweet created successfully.');
        expect(res.body.sweet.name).toEqual(testSweet.name);

        // Verify it was saved to the DB
        const sweetInDB = await Sweet.findOne({ name: testSweet.name });
        expect(sweetInDB).toBeDefined();
    });
});