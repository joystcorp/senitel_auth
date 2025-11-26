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

router.post('/', async (req, res) => {
  try {
    const { action, id, type } = req.body;
    
    if (!action || !id || !type) {
      return res.json({ success: false, message: 'All fields are required' });
    }
    
    if (action === 'reset_hwid') {
      if (type === 'user') {
        await User.findByIdAndUpdate(id, { hwid: null });
      } else {
        await License.findByIdAndUpdate(id, { hwid: null });
      }
      res.json({ success: true, message: 'HWID reset successfully' });
    }
    else if (action === 'toggle_status') {
      if (type === 'user') {
        const user = await User.findById(id);
        user.status = user.status === 'active' ? 'paused' : 'active';
        await user.save();
      } else {
        const license = await License.findById(id);
        license.status = license.status === 'active' ? 'paused' : 'active';
        await license.save();
      }
      res.json({ success: true, message: 'Status updated successfully' });
    }
    else if (action === 'toggle_ban') {
      if (type === 'user') {
        const user = await User.findById(id);
        user.status = user.status === 'banned' ? 'active' : 'banned';
        await user.save();
      } else {
        const license = await License.findById(id);
        license.status = license.status === 'banned' ? 'active' : 'banned';
        await license.save();
      }
      res.json({ success: true, message: 'Ban status updated successfully' });
    }
    else {
      res.json({ success: false, message: 'Invalid action' });
    }
  } catch (error) {
    console.error('Manage Error:', error);
    res.json({ success: false, message: 'Server error' });
  }
});

module.exports = router;