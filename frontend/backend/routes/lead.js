const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const nodemailer = require('nodemailer');

// ईमेल भेजने का सेटअप (Gmail के लिए)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,     // आपकी Gmail ID
    pass: process.env.EMAIL_PASS,     // App Password (Google App Password)
  },
});

// POST /api/leads
router.post('/', async (req, res) => {
  try {
    const { email, phone, source } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    // डेटाबेस में सेव करें
    const lead = new Lead({ email, phone, source });
    await lead.save();

    // आपको ईमेल नोटिफिकेशन भेजें
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,        // आपका ईमेल जहाँ नोटिफिकेशन चाहिए
      subject: 'New Lead Captured!',
      html: `<p>Email: ${email}</p><p>Phone: ${phone || 'N/A'}</p><p>Source: ${source}</p>`,
    });

    res.status(201).json({ message: 'Lead saved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;