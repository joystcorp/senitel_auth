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

router.post('/', async (req, res) => {
  try {
    const { licenseKey, hwid } = req.body;
    
    if (!licenseKey || !hwid) {
      return res.json({ success: false, message: 'License key and HWID are required' });
    }
    
    const license = await License.findOne({ licenseKey });
    if (!license) {
      return res.json({ success: false, message: 'Invalid license key' });
    }

    if (license.status !== 'active') {
      return res.json({ success: false, message: `License key is ${license.status}` });
    }

    if (license.expiryDate < new Date() && license.expiryDate.getFullYear() !== 9999) {
      return res.json({ success: false, message: 'License key has expired' });
    }

    // HWID Check
    if (!license.hwid) {
      license.hwid = hwid;
      await license.save();
      return res.json({ success: true, message: 'Activation successful - HWID locked' });
    } else if (license.hwid === hwid) {
      return res.json({ success: true, message: 'Activation successful' });
    } else {
      return res.json({ success: false, message: 'HWID mismatch' });
    }
  } catch (error) {
    console.error('Activate Key Error:', error);
    res.json({ success: false, message: 'Server error' });
  }
});

module.exports = router;