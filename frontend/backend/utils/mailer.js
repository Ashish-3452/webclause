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

// Branded email layout (white letterhead with the company logo). `body` must already be safe HTML.
// The logo is loaded from the live website, so it shows once the site is deployed.
const siteUrl = () => (agency.portalUrl || agency.website || '').replace(/\/$/, '');
const layout = ({ heading, body, ctaText, ctaUrl }) => `
<div style="background:#f1f3f9;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7f0;">
    <tr><td style="height:6px;background:#4b4ff0;background-image:linear-gradient(90deg,#1d7bff,#4b4ff0,#7b2ff7);font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td style="padding:24px 32px 18px;border-bottom:1px solid #eef0f6;">
      <a href="${siteUrl()}" style="text-decoration:none;">
        <img src="${siteUrl()}/logo.png" alt="${escapeHtml(agency.name)}" height="44" style="height:44px;width:auto;display:block;border:0;" />
      </a>
    </td></tr>
    <tr><td style="padding:28px 32px 8px;">
      <h2 style="font-size:20px;line-height:1.3;margin:0 0 14px;color:#1e1b4b;">${heading}</h2>
      <div style="color:#374151;font-size:14px;line-height:1.65;">${body}</div>
      ${
        ctaUrl
          ? `<a href="${ctaUrl}" style="display:inline-block;background:#4b4ff0;background-image:linear-gradient(90deg,#1d7bff,#7b2ff7);color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:8px;font-weight:bold;margin:22px 0 8px;">${escapeHtml(ctaText)}</a>`
          : ''
      }
    </td></tr>
    <tr><td style="padding:20px 32px 26px;">
      <p style="color:#9ca3af;font-size:12px;line-height:1.6;margin:0;border-top:1px solid #eef0f6;padding-top:16px;">
        <b style="color:#6b7280;">${escapeHtml(agency.name)}</b> · ${escapeHtml(agency.address)}<br />
        ${escapeHtml(agency.phone)} · <a href="mailto:${escapeHtml(agency.email)}" style="color:#4f46e5;text-decoration:none;">${escapeHtml(agency.email)}</a>
      </p>
    </td></tr>
  </table>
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
