// backend/src/server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const sweetRoutes = require('./routes/sweet.routes');
dotenv.config({ path: '../.env' }); // Load .env file

const app = express();

const allowedOrigins = ['http://localhost:5173'];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or postman)
    if (!origin) return callback(null, true); 
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true, // Allow cookies to be sent (useful for session/token management)
};

app.use(cors(corsOptions));

// Middleware
app.use(express.json()); // Body parser

// Connect to Database (Only connect if not in a test environment)
if (process.env.NODE_ENV !== 'test') {
    connectDB();
}

// --- ROUTES
app.get('/', (req, res) => res.send('API Running'));
app.use('/api/auth', authRoutes); 
app.use('/api/sweets', sweetRoutes);

// Export the app for testing and the main application file
module.exports = app;

if (process.env.NODE_ENV !== 'test') {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
}