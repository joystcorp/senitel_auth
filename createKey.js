const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI;
const conn = mongoose.createConnection(MONGODB_URI);

// License Schema
const licenseSchema = new mongoose.Schema({
  licenseKey: { type: String, unique: true, required: true },
  expiryDate: { type: Date, required: true },
  hwid: { type: String, default: null },
  status: { type: String, enum: ['active', 'paused', 'banned'], default: 'active' },
  createdAt: { type: Date, default: Date.now }
});

const License = conn.model('License', licenseSchema);

// Generate License Key
function generateLicenseKey() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let key = '';
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) key += '-';
    key += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return key;
}

router.post('/', async (req, res) => {
  try {
    const { expiryDays, customKey } = req.body;
    
    if (!expiryDays) {
      return res.json({ success: false, message: 'Expiry days are required' });
    }
    
    let expiryDate;
    if (expiryDays === 'lifetime') {
      expiryDate = new Date('9999-12-31');
    } else {
      expiryDate = new Date(Date.now() + parseInt(expiryDays) * 24 * 60 * 60 * 1000);
    }

    const licenseKey = customKey || generateLicenseKey();
    
    const license = new License({
      licenseKey,
      expiryDate
    });

    await license.save();
    res.json({ success: true, licenseKey, message: 'License key created successfully' });
  } catch (error) {
    if (error.code === 11000) {
      res.json({ success: false, message: 'License key already exists' });
    } else {
      console.error('Create Key Error:', error);
      res.json({ success: false, message: 'Server error' });
    }
  }
});

module.exports = router;