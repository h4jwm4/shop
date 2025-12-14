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

const updatedSweetData = {
    name: 'Updated Strawberry Delight',
    price: 9.99, 
}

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

const testSweet2 = {
    name: 'Chocolate Eclair',
    description: 'A rich pastry.',
    price: 3.50,
    category: 'Pastry',
    countInStock: 25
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

describe('GET /api/sweets (Fetch All Sweets)', () => {
    
    // FIX: Setup: Insert two sweets before running tests in this block
    beforeAll(async () => {
        // We use create here to insert the documents directly for testing
        // This runs once before all 'GET /api/sweets' tests.
        await Sweet.create(testSweet);
        await Sweet.create(testSweet2);
    });

    // FIX: Teardown: Clear the data after this block finishes 
    // This is optional since the global afterEach runs, but good practice for isolation.
    afterAll(async () => {
        // Delete the sweets created in beforeAll
        await Sweet.deleteMany({});
    });
    
    // --- Test 1: GREEN (Success Fetch) ---
    it('should return 200 OK and all sweets, accessible to anyone (public)', async () => {
        const res = await request(app)
            .get('/api/sweets');
        
        expect(res.statusCode).toEqual(200); 
        expect(res.body.length).toEqual(2);
        
        // Verify contents of the returned array
        const names = res.body.map(s => s.name).sort();
        expect(names).toEqual([testSweet2.name, testSweet.name].sort());
    });
});

describe('GET /api/sweets/:id (Fetch Single Sweet)', () => {
    let createdSweet;

    // Setup: Create a sweet to fetch before running these tests
    beforeAll(async () => {
        createdSweet = await Sweet.create(testSweet); // Saves the created document
    });

    // --- Test 1: GREEN (Success Fetch) ---
    it('should return 200 OK and the sweet when a valid ID is provided', async () => {
        const res = await request(app)
            .get(`/api/sweets/${createdSweet._id}`);

        expect(res.statusCode).toEqual(200); 
        expect(res.body.name).toEqual(testSweet.name);
        expect(res.body._id).toEqual(createdSweet._id.toHexString());
    });

    // --- Test 2: GREEN (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID', async () => {
        // Create a fake, valid-looking MongoDB ID
        const fakeId = new mongoose.Types.ObjectId().toHexString(); 
        
        const res = await request(app)
            .get(`/api/sweets/${fakeId}`);

        expect(res.statusCode).toEqual(404); 
        expect(res.body.msg).toEqual('Sweet not found.');
    });

    // --- Test 3: GREEN (Invalid ID Format - CastError) ---
    it('should return 404 Not Found for an improperly formatted ID', async () => {
        const res = await request(app)
            .get(`/api/sweets/123`); // '123' is not a valid ObjectId format

        expect(res.statusCode).toEqual(404); 
        expect(res.body.msg).toEqual('Sweet not found.');
    });
});

const invalidUpdateData = {
    price: -5.00, // Invalid: price minimum is 0
    category: 'InvalidCategory' // Invalid: must be one of the enum values
};


describe('PUT /api/sweets/:id (Update Sweet)', () => {
    let sweetToUpdate;
    // We use beforeEach here to reset the document state for each test
    beforeEach(async () => {
        // Clear all sweets, then create a fresh one for the test
        await Sweet.deleteMany({});
        sweetToUpdate = await Sweet.create(testSweet);
    });

    // --- Test 1: GREEN (Non-Admin Forbidden) ---
    it('should return 403 Forbidden for a regular user', async () => {
        const res = await request(app)
            .put(`/api/sweets/${sweetToUpdate._id}`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send(updatedSweetData);

        expect(res.statusCode).toEqual(403); 
        expect(res.body.msg).toEqual('Forbidden: Admin access required.');
    });

    // --- Test 2: GREEN (Admin Success) ---
    it('should return 200 OK and update the sweet for an admin', async () => {
        const res = await request(app)
            .put(`/api/sweets/${sweetToUpdate._id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(updatedSweetData);

        expect(res.statusCode).toEqual(200);
        expect(res.body.msg).toEqual('Sweet updated successfully.');
        expect(res.body.sweet.price).toEqual(updatedSweetData.price);

        /// Verify that the data was correctly persisted in the DB
        const sweetInDB = await Sweet.findById(sweetToUpdate._id);
        expect(sweetInDB.price).toEqual(updatedSweetData.price);
        
        // FIX THIS LINE: Expect the name to be the UPDATED name
        expect(sweetInDB.name).toEqual(updatedSweetData.name);
    });

    // --- Test 3: GREEN (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID (Admin)', async () => {
        const fakeId = new mongoose.Types.ObjectId().toHexString();
        
        const res = await request(app)
            .put(`/api/sweets/${fakeId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(updatedSweetData);

        expect(res.statusCode).toEqual(404);
        expect(res.body.msg).toEqual('Sweet not found.');
    });
    
    // --- Test 4: GREEN (Bad Request/Validation Error) ---
    it('should return 400 Bad Request if validation fails (e.g., negative price)', async () => {
        const res = await request(app)
            .put(`/api/sweets/${sweetToUpdate._id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(invalidUpdateData);

        expect(res.statusCode).toEqual(400);
        // Check for a specific validation error message (Mongoose default)
        expect(res.body.msg).toContain('Validation failed:');
    });
});

describe('DELETE /api/sweets/:id (Delete Sweet)', () => {
    let sweetToDelete;

    // We use beforeEach to ensure a fresh, existing sweet is present for each delete attempt
    beforeEach(async () => {
        sweetToDelete = await Sweet.create(testSweet);
    });

    // --- Test 1: RED (Non-Admin Forbidden) ---
    it('should return 403 Forbidden for a regular user', async () => {
        const res = await request(app)
            .delete(`/api/sweets/${sweetToDelete._id}`)
            .set('Authorization', `Bearer ${regularToken}`);

        // Assert against success (200) to force RED state
        expect(res.statusCode).not.toEqual(200); 
    });

    // --- Test 2: RED (Admin Success) ---
    it('should return 200 OK and delete the sweet for an admin', async () => {
        const res = await request(app)
            .delete(`/api/sweets/${sweetToDelete._id}`)
            .set('Authorization', `Bearer ${adminToken}`);

        // Assert against failure (404) to force RED state
        expect(res.statusCode).not.toEqual(404);
    });

    // --- Test 3: RED (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID (Admin)', async () => {
        // Create a fake ID that is NOT the ID of the sweet created in beforeEach
        const fakeId = new mongoose.Types.ObjectId().toHexString();
        
        const res = await request(app)
            .delete(`/api/sweets/${fakeId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        // Assert against success (200) to force RED state
        expect(res.statusCode).not.toEqual(200);
    });
});

describe('DELETE /api/sweets/:id (Delete Sweet)', () => {
    let sweetToDelete;

    // We use beforeEach to ensure a fresh, existing sweet is present for each delete attempt
    beforeEach(async () => {
        sweetToDelete = await Sweet.create(testSweet);
    });

    // --- Test 1: GREEN (Non-Admin Forbidden) ---
    it('should return 403 Forbidden for a regular user', async () => {
        const res = await request(app)
            .delete(`/api/sweets/${sweetToDelete._id}`)
            .set('Authorization', `Bearer ${regularToken}`);

        expect(res.statusCode).toEqual(403); 
        expect(res.body.msg).toEqual('Forbidden: Admin access required.');

        // Verify the sweet was NOT deleted
        const sweetInDB = await Sweet.findById(sweetToDelete._id);
        expect(sweetInDB).toBeDefined();
    });

    // --- Test 2: GREEN (Admin Success) ---
    it('should return 200 OK and delete the sweet for an admin', async () => {
        const res = await request(app)
            .delete(`/api/sweets/${sweetToDelete._id}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toEqual(200);
        expect(res.body.msg).toEqual('Sweet deleted successfully.');
        expect(res.body.sweet._id).toEqual(sweetToDelete._id.toHexString());

        // Verify the sweet IS deleted from the DB
        const sweetInDB = await Sweet.findById(sweetToDelete._id);
        expect(sweetInDB).toBeNull();
    });

    // --- Test 3: GREEN (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID (Admin)', async () => {
        // First, ensure the object is deleted
        await Sweet.findByIdAndDelete(sweetToDelete._id);
        
        const res = await request(app)
            .delete(`/api/sweets/${sweetToDelete._id}`) // Use the now-deleted ID
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toEqual(404);
        expect(res.body.msg).toEqual('Sweet not found.');
    });

    // --- Test 4: GREEN (Invalid ID Format - CastError) ---
    it('should return 404 Not Found for an improperly formatted ID (Admin)', async () => {
        const res = await request(app)
            .delete(`/api/sweets/123`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(res.statusCode).toEqual(404); 
        expect(res.body.msg).toEqual('Sweet not found.');
    });
});

describe('POST /api/sweets/:id/purchase (Purchase/Decrease Inventory)', () => {
    let purchasableSweet;
    const initialStock = 10;
    const purchaseQty = 3;

    beforeEach(async () => {
        purchasableSweet = await Sweet.create({
            name: 'High Stock Candy',
            description: 'Buy me!',
            price: 5.00,
            category: 'Gummy',
            countInStock: initialStock 
        });
    });
    
    // Clean up is usually handled by afterEach/afterAll in this file's context

    // --- Test 1: GREEN (Unauthorized) ---
    it('should return 401 Unauthorized if no token is provided', async () => {
        const res = await request(app)
            .post(`/api/sweets/${purchasableSweet._id}/purchase`)
            .send({ qty: purchaseQty });

        expect(res.statusCode).toEqual(401);
        expect(res.body.msg).toEqual('No token, authorization denied');
    });

    // --- Test 2: GREEN (Success - Valid Purchase) ---
    it('should return 200 OK and decrease countInStock for an authenticated user', async () => {
        const res = await request(app)
            .post(`/api/sweets/${purchasableSweet._id}/purchase`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send({ qty: purchaseQty }); 

        expect(res.statusCode).toEqual(200);
        expect(res.body.sweet.countInStock).toEqual(initialStock - purchaseQty);
        expect(res.body.msg).toContain(`Successfully purchased ${purchaseQty} units.`);
        
        // Verify DB state
        const sweetInDB = await Sweet.findById(purchasableSweet._id);
        expect(sweetInDB.countInStock).toEqual(initialStock - purchaseQty);
    });

    // --- Test 3: GREEN (Out of Stock) ---
    it('should return 400 Bad Request if the requested quantity exceeds stock', async () => {
        const res = await request(app)
            .post(`/api/sweets/${purchasableSweet._id}/purchase`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send({ qty: 15 }); 

        expect(res.statusCode).toEqual(400);
        expect(res.body.msg).toEqual('Insufficient stock for purchase.');
        
        // Verify stock did NOT change
        const sweetInDB = await Sweet.findById(purchasableSweet._id);
        expect(sweetInDB.countInStock).toEqual(initialStock);
    });

    // --- Test 4: GREEN (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID', async () => {
        const fakeId = new mongoose.Types.ObjectId().toHexString();
        
        const res = await request(app)
            .post(`/api/sweets/${fakeId}/purchase`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send({ qty: 1 });

        expect(res.statusCode).toEqual(404);
        expect(res.body.msg).toEqual('Sweet not found.');
    });
});

describe('POST /api/sweets/:id/restock (Admin Restock Inventory)', () => {
    let restockableSweet;
    const initialStock = 5;
    const restockQty = 100;
    const finalStock = initialStock + restockQty;

    beforeEach(async () => {
        restockableSweet = await Sweet.create({
            name: 'Low Stock Candy',
            description: 'Restock me!',
            price: 5.00,
            category: 'Gummy',
            countInStock: initialStock
        });
    });

    // --- Test 1: GREEN (Unauthorized) ---
    it('should return 401 Unauthorized if no token is provided', async () => {
        const res = await request(app)
            .post(`/api/sweets/${restockableSweet._id}/restock`)
            .send({ qty: restockQty });

        expect(res.statusCode).toEqual(401);
        expect(res.body.msg).toEqual('No token, authorization denied');
    });

    // --- Test 2: GREEN (Forbidden - Regular User) ---
    it('should return 403 Forbidden for a regular user', async () => {
        const res = await request(app)
            .post(`/api/sweets/${restockableSweet._id}/restock`)
            .set('Authorization', `Bearer ${regularToken}`)
            .send({ qty: restockQty });

        expect(res.statusCode).toEqual(403);
        expect(res.body.msg).toEqual('Forbidden: Admin access required.');
    });

    // --- Test 3: GREEN (Admin Success - Valid Restock) ---
    it('should return 200 OK and increase countInStock for an admin user', async () => {
        const res = await request(app)
            .post(`/api/sweets/${restockableSweet._id}/restock`)
            .set('Authorization', `Bearer ${adminToken}`) 
            .send({ qty: restockQty }); 

        expect(res.statusCode).toEqual(200);
        expect(res.body.sweet.countInStock).toEqual(finalStock);
        expect(res.body.msg).toContain(`Successfully restocked ${restockQty} units.`);
        
        // Verify DB state
        const sweetInDB = await Sweet.findById(restockableSweet._id);
        expect(sweetInDB.countInStock).toEqual(finalStock);
    });
    
    // --- Test 4: GREEN (Not Found) ---
    it('should return 404 Not Found for a valid but non-existent ID', async () => {
        const fakeId = new mongoose.Types.ObjectId().toHexString();
        
        const res = await request(app)
            .post(`/api/sweets/${fakeId}/restock`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ qty: 1 });

        expect(res.statusCode).toEqual(404);
        expect(res.body.msg).toEqual('Sweet not found.');
    });
});