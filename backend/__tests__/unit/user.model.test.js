// backend/__tests__/unit/user.model.test.js
const dotenv = require('dotenv');
dotenv.config({ path: './.env' }); // Load environment variables
const mongoose = require('mongoose');
const connectDB = require('../../src/config/db'); // Import the connect function

// Temporarily require the model, which we haven't created yet (it will fail the first time)
// Will throw an error until src/modules/auth/User.model.js is created
const User = require('../../src/modules/auth/User.model'); 

// Connect to the test database before running tests
beforeAll(async () => {
  // Ensure connection to the test database for isolated testing
  await connectDB(process.env.MONGO_URI_TEST);
});

// Clean up after each test to ensure test independence
afterEach(async () => {
  // Optional: Clean up collections if needed, but for validation we just need disconnection
});

// Disconnect after all tests are done
afterAll(async () => {
  await mongoose.connection.close();
});

describe('User Model Validation', () => {
  // --- Test 1: RED ---
  it('should be invalid if a required field (email) is empty', async () => {
    // Attempt to create a user object missing the email
    const user = new User({
      password: 'testPassword123',
      isAdmin: false
    });

    let err;
    try {
      await user.validate(); // Attempt validation
    } catch (error) {
      err = error;
    }

    // Expecting validation to fail and contain a specific message about the 'email' field
    expect(err).toBeDefined();
    expect(err.errors.email.message).toEqual('Email is required.');
    expect(err.name).toEqual('ValidationError');
  });

  // --- Test 2: RED ---
  it('should be invalid if password is empty', async () => {
    const user = new User({
      email: 'test@example.com',
    });

    let err;
    try {
      await user.validate();
    } catch (error) {
      err = error;
    }

    // Expecting validation to fail and contain a specific message about the 'password' field
    expect(err).toBeDefined();
    expect(err.errors.password.message).toEqual('Password is required.');
  });
});