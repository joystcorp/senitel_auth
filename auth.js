const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI environment variable is required');
  process.exit(1);
}

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB Connected'))
.catch(err => console.error('MongoDB Connection Error:', err));

// User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  expiryDate: { type: Date, required: true },
  hwid: { type: String, default: null },
  status: { type: String, enum: ['active', 'paused', 'banned'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

// License Schema
const licenseSchema = new mongoose.Schema({
  licenseKey: { type: String, unique: true, required: true },
  expiryDate: { type: Date, required: true },
  hwid: { type: String, default: null },
  status: { type: String, enum: ['active', 'paused', 'banned'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const License = mongoose.model('License', licenseSchema);

// Home Route
app.get('/', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Authentication System API is running!',
    endpoints: [
      'POST /createUser - Create new user',
      'POST /createKey - Create license key', 
      'POST /loginUser - User login',
      'POST /activateKey - Activate license key',
      'GET /getData - Get all data',
      'POST /manage - Manage users/keys'
    ]
  });
});

// Health Check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is healthy' });
});

module.exports = app;