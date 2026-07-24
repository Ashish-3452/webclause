const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const nodemailer = require('nodemailer');

// Hostinger का SMTP सेटअप (Gmail की जगह)
const transporter = nodemailer.createTransport({
  host: 'smtp.hostinger.com',
  port: 465,
  secure: true, // SSL
  auth: {
    user: 'info@webclause.com',     // आपकी होस्टिंगर ईमेल
    pass: 'WebClausebussinessmail3452@%^&&$1',    // वह पासवर्ड जो आपने info@webclause.com बनाते समय रखा था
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
      from: '"WebClause Lead" <info@webclause.com>',
      to: 'info@webclause.com',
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
    console.log('Lead email sent to info@webclause.com');

    res.status(201).json({ message: 'Lead saved and email sent' });
  } catch (err) {
    console.error('Lead save/email error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;