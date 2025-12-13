// backend/src/server.js
const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const sweetRoutes = require('./routes/sweet.routes');
dotenv.config({ path: '../.env' }); // Load .env file

const app = express();

// Middleware
app.use(express.json()); // Body parser

// Connect to Database (Only connect if not in a test environment)
if (process.env.NODE_ENV !== 'test') {
    connectDB();
}

// --- ROUTES
app.use('/api/auth', authRoutes); 
app.get('/', (req, res) => res.send('API Running'));
app.use('/api/sweets', sweetRoutes);

// Export the app for testing and the main application file
module.exports = app;

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
}