const crypto = require('crypto');
const User = require('../models/User');
const agency = require('../config/agency');
const { sendMail, escapeHtml } = require('./mailer');

const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;
const INVITE_DAYS = 7;

/**
 * Find a client's portal account by email, or create one with an unusable password and a
 * set-password token. Existing accounts only get missing phone / company filled in.
 * Returns { user, created, token }. Throws { status: 409 } if the email belongs to an admin.
 */
const findOrCreateClient = async ({ name, email, phone = '', company = '' }) => {
  let user = await User.findOne({ email });
  if (user) {
    if (user.role !== 'client') throw Object.assign(new Error('This email belongs to an admin account'), { status: 409 });
    let changed = false;
    if (phone && !user.phone) (user.phone = phone), (changed = true);
    if (company && !user.company) (user.company = company), (changed = true);
    if (changed) await user.save();
    return { user, created: false, token: null };
  }
  const token = crypto.randomBytes(32).toString('hex');
  user = new User({
    name: name || email.split('@')[0],
    email,
    phone,
    company,
    role: 'client',
    password: crypto.randomBytes(24).toString('hex'), // unusable until they set their own
    resetPasswordToken: User.hashToken(token),
    resetPasswordExpires: Date.now() + INVITE_DAYS * 86400000,
  });
  try {
    await user.save();
  } catch (err) {
    if (err.code !== 11000) throw err;
    return { user: await User.findOne({ email }), created: false, token: null }; // created in parallel
  }
  return { user, created: true, token };
};

/** Fresh set-password link for an existing client (also used to re-send an expired invite) */
const newInviteToken = async (user) => {
  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = User.hashToken(token);
  user.resetPasswordExpires = Date.now() + INVITE_DAYS * 86400000;
  await user.save();
  return token;
};

const sendInvite = (user, token) =>
  sendMail({
    to: user.email,
    subject: `Your ${agency.name} Client Portal account`,
    heading: `Welcome to ${escapeHtml(agency.name)}, ${escapeHtml(user.name)}!`,
    body: `<p>We have created your Client Portal account. Here you can review and sign agreements, pay invoices, follow your project's progress and ask for support.</p><p>Click below to set your password. The link is valid for ${INVITE_DAYS} days.</p>`,
    ctaText: 'Set my password',
    ctaUrl: portal(`/reset-password?token=${token}`),
  });

module.exports = { findOrCreateClient, newInviteToken, sendInvite };
