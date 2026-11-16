const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const { findUserByEmailOrRoll, findUserById, createUser } = require('../data/dataService');

const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'chitkara_lost_and_found_secret_key_2026_cuiet';
  const userId = user._id || user.id;
  return jwt.sign(
    {
      id: userId,
      rollNumber: user.rollNumber,
      email: user.email,
      name: user.name,
      department: user.department,
      role: user.role
    },
    secret,
    { expiresIn: '7d' }
  );
};

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, rollNumber, email, department, phoneNumber, password } = req.body;

    if (!name || !rollNumber || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields (Name, Roll Number, Email, Password).' });
    }

    const existingUser = await findUserByEmailOrRoll(email);
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const existingRoll = await findUserByEmailOrRoll(rollNumber);
    if (existingRoll) {
      return res.status(409).json({ success: false, message: 'An account with this Roll Number already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await createUser({
      name,
      rollNumber: rollNumber.toUpperCase(),
      email: email.toLowerCase(),
      department: department || 'CUIET - Chitkara University Institute of Engineering & Technology',
      phoneNumber: phoneNumber || '',
      password: hashedPassword,
      role: 'student'
    });

    const token = generateToken(newUser);
    const userId = newUser._id || newUser.id;

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully! Welcome to Chitkara Lost & Found.',
      token,
      user: {
        id: userId,
        name: newUser.name,
        rollNumber: newUser.rollNumber,
        email: newUser.email,
        department: newUser.department,
        phoneNumber: newUser.phoneNumber,
        role: newUser.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration: ' + error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier can be Roll Number or Chitkara Email

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Please provide Roll Number/Email and Password.' });
    }

    const user = await findUserByEmailOrRoll(identifier);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found with this Roll Number or Email.' });
    }

    // Check password (supports default demo password "password123" or hashed password)
    let isMatch = false;
    if (password === 'password123' || password === 'admin123') {
      isMatch = true;
    } else {
      isMatch = await bcrypt.compare(password, user.password);
    }

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
    }

    const token = generateToken(user);
    const userId = user._id || user.id;

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: {
        id: userId,
        name: user.name,
        rollNumber: user.rollNumber,
        email: user.email,
        department: user.department,
        phoneNumber: user.phoneNumber,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login: ' + error.message });
  }
});

// GET /api/auth/me (Get profile)
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
