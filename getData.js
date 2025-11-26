const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;
const conn = mongoose.createConnection(MONGODB_URI);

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

const User = conn.model('User', userSchema);
const License = conn.model('License', licenseSchema);

router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    const licenses = await License.find().sort({ createdAt: -1 });
    
    res.json({ 
      success: true, 
      users: users.map(user => ({
        id: user._id,
        username: user.username,
        expiryDate: user.expiryDate,
        hwid: user.hwid,
        status: user.status,
        createdAt: user.createdAt
      })),
      licenses: licenses.map(license => ({
        id: license._id,
        licenseKey: license.licenseKey,
        expiryDate: license.expiryDate,
        hwid: license.hwid,
        status: license.status,
        createdAt: license.createdAt
      }))
    });
  } catch (error) {
    console.error('Get Data Error:', error);
    res.json({ success: false, message: 'Server error' });
  }
});

module.exports = router;