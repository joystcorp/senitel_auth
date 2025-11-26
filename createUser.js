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
    const { username, password, expiryDays } = req.body;
    
    if (!username || !password || !expiryDays) {
      return res.json({ success: false, message: 'All fields are required' });
    }
    
    let expiryDate;
    if (expiryDays === 'lifetime') {
      expiryDate = new Date('9999-12-31');
    } else {
      expiryDate = new Date(Date.now() + parseInt(expiryDays) * 24 * 60 * 60 * 1000);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = new User({
      username,
      password: hashedPassword,
      expiryDate
    });

    await user.save();
    res.json({ success: true, message: 'User created successfully' });
  } catch (error) {
    if (error.code === 11000) {
      res.json({ success: false, message: 'Username already exists' });
    } else {
      console.error('Create User Error:', error);
      res.json({ success: false, message: 'Server error' });
    }
  }
});

module.exports = router;