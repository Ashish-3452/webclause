const nodemailer = require('nodemailer');
const agency = require('../config/agency');

let transporter;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.hostinger.com',
      port: parseInt(process.env.EMAIL_PORT, 10) || 465,
      secure: true,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
};

// Escape user-supplied text before putting it inside HTML emails
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Branded email layout. `body` must already be safe HTML.
const layout = ({ heading, body, ctaText, ctaUrl }) => `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;background:#0B0C10;color:#ffffff;padding:32px;border-radius:12px;">
    <h1 style="color:#00D4FF;margin:0 0 4px;font-size:24px;">${escapeHtml(agency.name)}</h1>
    <p style="color:#6b7280;margin:0 0 24px;font-size:12px;">Client Portal</p>
    <h2 style="font-size:20px;margin:0 0 16px;">${heading}</h2>
    <div style="color:#d1d5db;font-size:14px;line-height:1.6;">${body}</div>
    ${
      ctaUrl
        ? `<a href="${ctaUrl}" style="display:inline-block;background:#00D4FF;color:#000;padding:12px 28px;text-decoration:none;border-radius:8px;font-weight:bold;margin:24px 0 8px;">${escapeHtml(ctaText)}</a>`
        : ''
    }
    <p style="color:#6b7280;font-size:12px;margin-top:32px;border-top:1px solid #1f2937;padding-top:16px;">
      ${escapeHtml(agency.name)} · ${escapeHtml(agency.address)} · ${escapeHtml(agency.phone)}
    </p>
  </div>`;

// Never throws: an email failure must not break the main action.
const sendMail = async ({ to, subject, heading, body, ctaText, ctaUrl }) => {
  if (!to) return false;
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn(`[mailer] EMAIL_USER/EMAIL_PASS not set, skipped: "${subject}"`);
    return false;
  }
  try {
    await getTransporter().sendMail({
      from: `"${agency.name}" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html: layout({ heading, body, ctaText, ctaUrl }),
    });
    return true;
  } catch (err) {
    console.error(`[mailer] Failed to send "${subject}":`, err.message);
    return false;
  }
};

module.exports = { sendMail, escapeHtml };
