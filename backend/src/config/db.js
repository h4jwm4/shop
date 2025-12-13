const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' }); // Load environment variables

const connectDB = async (dbURI) => {
  // Use the provided URI or default to the development URI
  const uri = dbURI || process.env.MONGO_URI; 

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected successfully.');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    // Exit process with failure
    process.exit(1); 
  }
};

module.exports = connectDB;