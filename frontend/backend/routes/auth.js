const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const crypto = require('crypto');
const authMiddleware = require('../middleware/auth');
const { rateLimit, asString, isEmail } = require('../utils/security');
const { sendMail } = require('../utils/mailer');

// Brute-force protection
const loginLimiter = rateLimit({ name: 'login', windowMs: 15 * 60 * 1000, max: 10, message: 'Too many login attempts. Please wait 15 minutes and try again.' });
const signupLimiter = rateLimit({ name: 'signup', windowMs: 60 * 60 * 1000, max: 10 });
const resetLimiter = rateLimit({ name: 'reset', windowMs: 15 * 60 * 1000, max: 5 });

// Per-account lock: works even if an attacker rotates IP addresses.
// 10 wrong passwords for one email in 15 minutes locks password login for that email for 15 minutes.
const FAIL_WINDOW = 15 * 60 * 1000;
const MAX_FAILS = 10;
const failures = new Map(); // email -> { count, reset }
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of failures) if (v.reset <= now) failures.delete(k);
}, FAIL_WINDOW).unref();
const lockedFor = (email) => {
  const f = failures.get(email);
  return f && f.reset > Date.now() && f.count >= MAX_FAILS ? Math.ceil((f.reset - Date.now()) / 1000) : 0;
};
const recordFailure = (email) => {
  const now = Date.now();
  const f = failures.get(email);
  if (!f || f.reset <= now) failures.set(email, { count: 1, reset: now + FAIL_WINDOW });
  else f.count += 1;
};

// Public OAuth client ID (not a secret). Override with GOOGLE_CLIENT_ID in .env.
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '494957170138-t7mdvkmidf1omb4lq4vatbopmrmaho4e.apps.googleusercontent.com';

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

// JWT टोकन जनरेट करना
const generateToken = (user) => {
  // Remember the last sign-in (shown in the admin client list); never blocks the login
  User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch(() => {});
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/register
router.post('/register', signupLimiter, async (req, res) => {
  try {
    const name = asString(req.body.name, 120);
    const email = asString(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (name.length < 2) return res.status(400).json({ message: 'Please enter your name' });
    if (!isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address' });
    if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    user = new User({ name, email, password });
    await user.save();

    const token = generateToken(user);
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/login
router.post('/login', loginLimiter, async (req, res) => {
  try {
    const email = asString(req.body.email, 254).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({ message: 'Invalid email or password' });

    const wait = lockedFor(email);
    if (wait) {
      res.set('Retry-After', String(wait));
      return res.status(429).json({ message: 'Too many wrong passwords for this account. Please wait 15 minutes, or use "Forgot password".' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      recordFailure(email);
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    failures.delete(email);

    const token = generateToken(user);
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/auth/google  { accessToken }
// The browser gets an access token from Google; we verify it WITH GOOGLE before trusting the email.
// (Never trust an email sent by the browser: anyone could send the admin's email.)
router.post('/google', loginLimiter, async (req, res) => {
  try {
    const accessToken = asString(req.body.accessToken, 4096);
    if (!accessToken) return res.status(400).json({ message: 'Google sign-in failed. Please try again.' });

    // 1. Token must be valid AND issued to OUR app (stops tokens obtained by other apps being replayed here)
    const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`);
    const info = await infoRes.json().catch(() => ({}));
    if (!infoRes.ok || info.error || (info.aud !== GOOGLE_CLIENT_ID && info.azp !== GOOGLE_CLIENT_ID)) {
      return res.status(401).json({ message: 'Google sign-in could not be verified. Please try again.' });
    }
    // 2. Email must be verified by Google
    const email = asString(info.email, 254).toLowerCase();
    if (!isEmail(email) || !(info.email_verified === true || info.email_verified === 'true')) {
      return res.status(401).json({ message: 'Your Google email address is not verified.' });
    }
    // 3. Profile details (name, picture) from Google, not from the browser
    const profile = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${accessToken}` } })
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name: asString(profile.name, 120) || email.split('@')[0],
        email,
        password: crypto.randomBytes(24).toString('hex'),
        avatar: asString(profile.picture, 500),
      });
      await user.save();
    } else if (!user.avatar && profile.picture) {
      user.avatar = asString(profile.picture, 500);
      await user.save();
    }

    res.json({ token: generateToken(user), user: publicUser(user) });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ========== FORGOT PASSWORD ==========
router.post('/forgot-password', resetLimiter, async (req, res) => {
  const reply = () => res.json({ message: 'If that email exists, a reset link has been sent.' });
  try {
    const email = asString(req.body.email, 254).toLowerCase();
    if (!isEmail(email)) return reply();

    const user = await User.findOne({ email });
    if (!user) return reply(); // don't reveal whether the email exists

    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = User.hashToken(token);
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    const base = (process.env.FRONTEND_URL || 'https://www.webclause.com').replace(/\/$/, '');
    await sendMail({
      to: user.email,
      subject: 'Reset your WebClause password',
      heading: 'Reset your password',
      body: '<p>You asked to reset your password. Click the button below to choose a new one.</p><p style="color:#9ca3af;font-size:12px">This link expires in 1 hour. If you did not ask for this, you can ignore this email.</p>',
      ctaText: 'Reset password',
      ctaUrl: `${base}/reset-password?token=${token}`,
    });
    reply();
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ========== RESET PASSWORD ==========
router.post('/reset-password', resetLimiter, async (req, res) => {
  try {
    const token = asString(req.body.token, 128);
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!/^[a-f0-9]{64}$/.test(token)) return res.status(400).json({ message: 'Invalid or expired reset link.' });
    if (password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const user = await User.findOne({
      resetPasswordToken: User.hashToken(token),
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset link.' });
    }

    // Update password
    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password reset successful! You can now login.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

module.exports = router;