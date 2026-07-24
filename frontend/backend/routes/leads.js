const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const nodemailer = require('nodemailer');

// Nodemailer ट्रांसपोर्टर (Gmail SMTP के साथ)
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER,   // आपकी Gmail ID
    pass: process.env.EMAIL_PASS,   // आपका Gmail App Password (बिना स्पेस के)
  },
});

// POST /api/leads
router.post('/', async (req, res) => {
  try {
    const { email, phone, source } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    // डेटाबेस में सेव करें
    const lead = new Lead({ email, phone: phone || '', source: source || 'contact-form' });
    await lead.save();

    // ईमेल भेजें
    const mailOptions = {
      from: `"WebClause Lead" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: '🔥 New Lead Captured on WebClause!',
      html: `
        <h2>New Lead Details</h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Phone:</strong> ${phone || 'Not provided'}</p>
        <p><strong>Source:</strong> ${source || 'Unknown'}</p>
        <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log('Lead email sent to', process.env.ADMIN_EMAIL);

    res.status(201).json({ message: 'Lead saved and email sent' });
  } catch (err) {
    console.error('Lead save/email error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;