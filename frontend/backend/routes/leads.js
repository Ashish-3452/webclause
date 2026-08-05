const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const nodemailer = require('nodemailer');

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.EMAIL_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER || 'info@webclause.com',
    pass: process.env.EMAIL_PASS,
  },
});

// POST /api/leads - New lead
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, details, source } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Save to database
    const lead = new Lead({ 
      name: name || '',
      email, 
      phone: phone || '', 
      details: details || '',
      source: source || 'contact-form'
    });
    await lead.save();

    // Send email notification
    try {
      const mailOptions = {
        from: `"WebClause Leads" <${process.env.EMAIL_USER || 'info@webclause.com'}>`,
        to: 'info@webclause.com',
        subject: '🔥 New Lead Captured on WebClause!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0B0C10; color: #fff; padding: 20px; border-radius: 10px;">
            <h2 style="color: #00D4FF;">🚀 New Lead Details</h2>
            <table style="width: 100%; border-collapse: collapse;">
              <tr><td style="padding: 10px; border-bottom: 1px solid #2A2D35;"><strong>Name:</strong></td><td style="padding: 10px; border-bottom: 1px solid #2A2D35;">${name || 'Not provided'}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #2A2D35;"><strong>Email:</strong></td><td style="padding: 10px; border-bottom: 1px solid #2A2D35;">${email}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #2A2D35;"><strong>Phone:</strong></td><td style="padding: 10px; border-bottom: 1px solid #2A2D35;">${phone || 'Not provided'}</td></tr>
              <tr><td style="padding: 10px; border-bottom: 1px solid #2A2D35;"><strong>Source:</strong></td><td style="padding: 10px; border-bottom: 1px solid #2A2D35;">${source || 'contact-form'}</td></tr>
              <tr><td style="padding: 10px;"><strong>Details:</strong></td><td style="padding: 10px;">${details || 'No details'}</td></tr>
            </table>
            <p style="color: #A0A0B0; margin-top: 20px;">📅 Date: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      console.log('✅ Lead email sent to info@webclause.com');
    } catch (emailErr) {
      console.error('❌ Email failed:', emailErr.message);
      // Email fail hone pe bhi lead save hoti rahegi
    }

    res.status(201).json({ message: 'Lead saved successfully', lead });
  } catch (err) {
    console.error('❌ Lead save error:', err);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// GET /api/leads - Admin ke liye leads list
router.get('/', async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/leads/:id - Lead status update
router.put('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(lead);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;