const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth');
const { findUserByEmailOrRoll, findUserById, createUser, updateUserRole } = require('../data/dataService');
const { sendWelcomeEmail, sendLoginOtpEmail } = require('../utils/emailService');
const { createOtp, verifyOtp } = require('../utils/otpService');

const CHITKARA_EMAIL_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*chitkara\.edu\.in$/i;

const isValidChitkaraEmail = (email) => {
  return CHITKARA_EMAIL_REGEX.test(String(email || '').trim());
};

const isAdminEmail = (email) => {
  const list = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(String(email || '').trim().toLowerCase());
};

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured.');
  }
  return secret;
};

const generateToken = (user) => {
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
    getJwtSecret(),
    { expiresIn: '7d' }
  );
};

const formatUserResponse = (user) => ({
  id: user._id || user.id,
  name: user.name,
  rollNumber: user.rollNumber,
  email: user.email,
  department: user.department,
  phoneNumber: user.phoneNumber,
  role: user.role
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, rollNumber, email, department, phoneNumber, password } = req.body;

    if (!name || !rollNumber || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (Name, Roll Number, Chitkara Email, Password).'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidChitkaraEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please register with a valid Chitkara University email ending with .chitkara.edu.in'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const existingUser = await findUserByEmailOrRoll(normalizedEmail);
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
      name: name.trim(),
      rollNumber: rollNumber.trim().toUpperCase(),
      email: normalizedEmail,
      department: department || 'CUIET - Chitkara University Institute of Engineering & Technology',
      phoneNumber: phoneNumber ? phoneNumber.trim() : '',
      password: hashedPassword,
      role: isAdminEmail(normalizedEmail) ? 'admin' : 'student'
    });

    let emailSent = false;
    try {
      const mailResult = await sendWelcomeEmail({
        to: newUser.email,
        name: newUser.name,
        rollNumber: newUser.rollNumber
      });
      emailSent = mailResult.sent;
    } catch (mailErr) {
      console.error('Welcome email error:', mailErr.message);
    }

    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      emailSent,
      message: emailSent
        ? 'Account registered successfully! A welcome email has been sent to your Chitkara inbox.'
        : 'Account registered successfully! Welcome to Chitkara Lost & Found.',
      token,
      user: formatUserResponse(newUser)
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration: ' + error.message });
  }
});

// POST /api/auth/login (Step 1: Verify Chitkara email & password, then send OTP)
router.post('/login', async (req, res) => {
  try {
    const rawEmail = req.body.email || req.body.identifier;
    const { password } = req.body;

    if (!rawEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your Chitkara email ID and password.'
      });
    }

    const normalizedEmail = rawEmail.trim().toLowerCase();
    if (!isValidChitkaraEmail(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Chitkara email ID with domain .chitkara.edu.in'
      });
    }

    const user = await findUserByEmailOrRoll(normalizedEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No account found with this Chitkara email ID. Please register first.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Please try again.'
      });
    }

    const userId = user._id || user.id;
    const otp = createOtp(user.email, userId);

    let emailSent = false;
    try {
      const mailResult = await sendLoginOtpEmail({
        to: user.email,
        name: user.name,
        otp
      });
      emailSent = mailResult.sent;
    } catch (mailErr) {
      console.error('OTP email send error:', mailErr.message);
      return res.status(500).json({
        success: false,
        message: 'Password verified, but failed to send OTP email. Check SMTP settings in server/.env.'
      });
    }

    const otpSessionToken = jwt.sign(
      { email: user.email, purpose: 'otp_resend' },
      getJwtSecret(),
      { expiresIn: '5m' }
    );

    return res.json({
      success: true,
      otpRequired: true,
      email: user.email,
      otpSessionToken,
      emailSent,
      message: emailSent
        ? `OTP sent to ${user.email}. Please check your inbox.`
        : 'SMTP is not configured yet. Check the server terminal for your 6-digit OTP.'
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login: ' + error.message });
  }
});

// POST /api/auth/verify-otp (Step 2: Verify OTP and issue JWT)
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please enter the 6-digit OTP sent to your email.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const result = verifyOtp(normalizedEmail, otp);

    if (!result.valid) {
      return res.status(401).json({
        success: false,
        message: result.message
      });
    }

    let user = await findUserByEmailOrRoll(normalizedEmail);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User account not found.' });
    }

    if (isAdminEmail(normalizedEmail) && user.role !== 'admin') {
      const updated = await updateUserRole(user._id || user.id, 'admin');
      if (updated) user = updated;
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: formatUserResponse(user)
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return res.status(500).json({ success: false, message: 'Server error during OTP verification: ' + error.message });
  }
});

// POST /api/auth/resend-otp
router.post('/resend-otp', async (req, res) => {
  try {
    const { otpSessionToken } = req.body;
    if (!otpSessionToken) {
      return res.status(400).json({ success: false, message: 'Session expired. Please sign in again.' });
    }

    let decoded;
    try {
      decoded = jwt.verify(otpSessionToken, getJwtSecret());
    } catch {
      return res.status(401).json({ success: false, message: 'OTP session expired. Please sign in again.' });
    }

    if (decoded.purpose !== 'otp_resend' || !decoded.email) {
      return res.status(401).json({ success: false, message: 'Invalid OTP session.' });
    }

    const user = await findUserByEmailOrRoll(decoded.email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const otp = createOtp(user.email, user._id || user.id);
    const mailResult = await sendLoginOtpEmail({
      to: user.email,
      name: user.name,
      otp
    });

    return res.json({
      success: true,
      emailSent: mailResult.sent,
      message: mailResult.sent
        ? `A new OTP has been sent to ${user.email}.`
        : 'SMTP is not configured yet. Check the server terminal for your new 6-digit OTP.'
    });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return res.status(500).json({ success: false, message: 'Failed to resend OTP: ' + error.message });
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
