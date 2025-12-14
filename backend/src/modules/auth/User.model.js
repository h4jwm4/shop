// backend/src/modules/auth/User.model.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required.'],
    minlength: [6, 'Password must be at least 6 characters.'],
  },
  isAdmin: {
    type: Boolean,
    default: false, // Default role is regular user
  },
}, { timestamps: true });

// --- Mongoose Pre-Save Hook for Password Hashing ---
// This middleware runs BEFORE saving the user document to the database.
UserSchema.pre('save', async function() { 
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    // When using async hook, just return if nothing needs to be done.
    return; 
  }

  // No try/catch needed here either, if an error occurs, Mongoose will handle the rejection.
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  // Do NOT call next()
});

// --- Method to compare passwords (will be used in Login logic) ---
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);

module.exports = User;