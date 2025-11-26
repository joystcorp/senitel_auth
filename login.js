const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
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

const User = conn.model('User', userSchema);

router.post('/', async (req, res) => {
  try {
    const { username, password, hwid } = req.body;
    
    if (!username || !password || !hwid) {
      return res.json({ success: false, message: 'All fields are required' });
    }
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.json({ success: false, message: 'Invalid credentials' });
    }

    if (user.status !== 'active') {
      return res.json({ success: false, message: `Account is ${user.status}` });
    }

    if (user.expiryDate < new Date() && user.expiryDate.getFullYear() !== 9999) {
      return res.json({ success: false, message: 'Account has expired' });
    }

    // HWID Check
    if (!user.hwid) {
      user.hwid = hwid;
      await user.save();
      return res.json({ success: true, message: 'Login successful - HWID locked' });
    } else if (user.hwid === hwid) {
      return res.json({ success: true, message: 'Login successful' });
    } else {
      return res.json({ success: false, message: 'HWID mismatch' });
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.json({ success: false, message: 'Server error' });
  }
});

module.exports = router;