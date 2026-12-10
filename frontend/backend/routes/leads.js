const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Lead = require('../models/Lead');
const User = require('../models/User');
const agency = require('../config/agency');
const { sendMail, escapeHtml } = require('../utils/mailer');
const { rateLimit, asString, isEmail } = require('../utils/security');
const { isId } = require('../utils/agreementService');

const { STATUSES, OPEN_STATUSES, LEGACY_STATUS, SOURCES, ACTIVITY_TYPES } = Lead;
const PUBLIC_SOURCES = ['contact-form', 'exit-popup', 'pricing', 'blog-cta', 'direct'];
const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;

const fail = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    const first = err.errors && Object.values(err.errors)[0];
    return res.status(400).json({ message: first?.message || err.message });
  }
  console.error('[leads]', err);
  res.status(500).json({ message: 'Server error' });
};

const dateOrNull = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

// =====================================================================
// PUBLIC: website forms (contact page, exit popup, pricing page)
// =====================================================================
const leadLimiter = rateLimit({ name: 'lead', windowMs: 10 * 60 * 1000, max: 5, message: 'Too many submissions. Please try again later or WhatsApp us.' });

router.post('/', leadLimiter, async (req, res) => {
  try {
    const b = req.body || {};
    // Honeypot: real visitors never see or fill this field; bots do.
    if (asString(b.company_website)) return res.status(201).json({ message: 'Thank you! We will get back to you shortly.' });

    const email = asString(b.email, 254).toLowerCase();
    const phone = asString(b.phone, 20).replace(/[^\d+\-\s]/g, '');
    // Visitors may leave an email, a phone number or both
    if (email && !isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address' });
    if (!email && phone.replace(/\D/g, '').length < 10) return res.status(400).json({ message: 'Please enter a valid phone number or email address' });
    const source = PUBLIC_SOURCES.includes(b.source) ? b.source : 'contact-form';
    const fields = {
      name: asString(b.name, 120),
      phone,
      service: asString(b.service, 120),
      budget: asString(b.budget, 80),
      details: asString(b.details, 3000),
      pageUrl: asString(b.pageUrl, 300),
    };

    // Same person writing again within 60 days: update the existing open lead instead of duplicating it
    const since = new Date(Date.now() - 60 * 86400000);
    let lead = await Lead.findOne({ ...(email ? { email } : { phone }), status: { $in: OPEN_STATUSES }, createdAt: { $gte: since } }).sort({ createdAt: -1 });
    const repeat = Boolean(lead);
    if (lead) {
      for (const [k, v] of Object.entries(fields)) if (v && (k !== 'details' || !lead.details)) lead[k] = v;
      if (email && !lead.email) lead.email = email;
      lead.submissions = (lead.submissions || 1) + 1;
      lead.log('system', `Submitted the ${source} form again${fields.details ? `: "${fields.details.slice(0, 500)}"` : ''}`);
      // A returning lead is hot: bring it back to the top of the follow-up list
      if (!lead.followUpAt || lead.followUpAt > new Date()) lead.followUpAt = new Date();
    } else {
      lead = new Lead({ ...(email ? { email } : {}), source, ...fields, followUpAt: new Date() });
      lead.log('system', `Lead captured from ${source}`);
    }
    await lead.save();

    const rows = [
      ['Name', fields.name || 'Not provided'],
      ['Email', email || 'Not provided'],
      ['Phone', phone || 'Not provided'],
      ['Service', fields.service || '-'],
      ['Budget', fields.budget || '-'],
      ['Source', source],
      ['Message', fields.details || '-'],
    ]
      .map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;color:#9ca3af;vertical-align:top">${k}</td><td style="padding:8px 0;white-space:pre-line">${escapeHtml(v)}</td></tr>`)
      .join('');

    sendMail({
      to: agency.notifyEmail,
      subject: `${repeat ? '🔁 Returning' : '🔥 New'} lead: ${fields.name || email || phone}`,
      heading: repeat ? 'A lead contacted you again' : 'New lead from your website',
      body: `<table style="font-size:14px">${rows}</table><p style="margin-top:16px">Reply within 1 hour to win the deal: speed matters most.</p>`,
      ctaText: 'Open in CRM',
      ctaUrl: portal(`/admin/leads/view?id=${lead._id}`),
    });

    if (!repeat) {
      sendMail({
        to: email,
        subject: `Thanks for contacting ${agency.name}`,
        heading: `Hi ${escapeHtml(fields.name || 'there')}, thanks for reaching out!`,
        body: `<p>We have received your enquiry and will get back to you within 1 working day, usually much sooner.</p><p>Need a faster reply? Call or WhatsApp us at <b>${escapeHtml(agency.phone)}</b>.</p>`,
      });
    }

    res.status(201).json({ message: 'Thank you! We will get back to you shortly.' });
  } catch (err) {
    fail(res, err);
  }
});

// =====================================================================
// ADMIN ONLY below this line
// =====================================================================
router.use(authMiddleware, async (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const adminName = async (req) => (await User.findById(req.user.id).select('name'))?.name || 'Admin';

const load = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(404).json({ message: 'Lead not found' });
    return null;
  }
  const lead = await Lead.findById(req.params.id);
  if (!lead) res.status(404).json({ message: 'Lead not found' });
  return lead;
};

// Records created before the CRM upgrade used converted/closed: migrate them once per process
let migrated = false;
const migrateLegacy = async () => {
  if (migrated) return;
  for (const [from, to] of Object.entries(LEGACY_STATUS)) await Lead.updateMany({ status: from }, { $set: { status: to } });
  migrated = true;
};

const EDITABLE = ['name', 'phone', 'company', 'city', 'service', 'budget', 'details', 'lostReason'];
const applyEdits = (lead, b) => {
  for (const k of EDITABLE) if (b[k] !== undefined) lead[k] = asString(b[k], k === 'details' ? 3000 : 300);
  if (b.email !== undefined) {
    const e = asString(b.email, 254).toLowerCase();
    if (e && !isEmail(e)) throw Object.assign(new Error('Invalid email address'), { name: 'ValidationError' });
    lead.email = e;
  }
  if (b.source !== undefined && SOURCES.includes(b.source)) lead.source = b.source;
  if (b.value !== undefined) lead.value = Math.max(0, Math.min(1e9, Number(b.value) || 0));
  if (b.followUpAt !== undefined) lead.followUpAt = dateOrNull(b.followUpAt);
};

const setStatus = (lead, status, by, reason) => {
  const from = lead.stage();
  if (!STATUSES.includes(status) || from === status) return;
  lead.status = status;
  if (status === 'won') {
    lead.wonAt = new Date();
    lead.followUpAt = null;
  }
  if (status === 'lost') {
    lead.lostReason = reason || lead.lostReason;
    lead.followUpAt = null;
  }
  if (from === 'won' && status !== 'won') lead.wonAt = null;
  lead.log('status', `Moved from ${from} to ${status}${status === 'lost' && lead.lostReason ? ` (${lead.lostReason})` : ''}`, by);
};

// GET /api/leads/meta
router.get('/meta', (req, res) => res.json({ statuses: STATUSES, sources: SOURCES, activityTypes: ACTIVITY_TYPES.filter((t) => !['status', 'system'].includes(t)) }));

// GET /api/leads?status=&source=&q=&due=1
router.get('/', async (req, res) => {
  try {
    await migrateLegacy();
    const filter = {};
    if (STATUSES.includes(req.query.status)) filter.status = req.query.status;
    if (SOURCES.includes(req.query.source)) filter.source = req.query.source;
    if (req.query.due === '1') {
      filter.status = { $in: OPEN_STATUSES };
      filter.followUpAt = { $ne: null, $lte: new Date() };
    }
    const q = asString(req.query.q, 100);
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { company: rx }];
    }
    const leads = await Lead.find(filter).select('-activity').sort({ createdAt: -1 }).limit(1000).lean();

    // Stats over all leads (not the filtered list)
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const [byStatus, openValue, wonMonth, dueCount, newMonth] = await Promise.all([
      Lead.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Lead.aggregate([{ $match: { status: { $in: OPEN_STATUSES } } }, { $group: { _id: null, v: { $sum: '$value' } } }]),
      Lead.aggregate([{ $match: { status: 'won', wonAt: { $gte: monthStart } } }, { $group: { _id: null, v: { $sum: '$value' }, n: { $sum: 1 } } }]),
      Lead.countDocuments({ status: { $in: OPEN_STATUSES }, followUpAt: { $ne: null, $lte: now } }),
      Lead.countDocuments({ createdAt: { $gte: monthStart } }),
    ]);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    byStatus.forEach((r) => (counts[r._id] = r.count));
    const closed = counts.won + counts.lost;
    res.json({
      leads,
      stats: {
        counts,
        total: Object.values(counts).reduce((a, b) => a + b, 0),
        pipelineValue: openValue[0]?.v || 0,
        wonThisMonth: { count: wonMonth[0]?.n || 0, value: wonMonth[0]?.v || 0 },
        followUpsDue: dueCount,
        newThisMonth: newMonth,
        conversionRate: closed ? Math.round((counts.won / closed) * 100) : null,
      },
    });
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/leads/:id
router.get('/:id', async (req, res) => {
  try {
    await migrateLegacy();
    const lead = await load(req, res);
    if (!lead) return;
    await lead.populate([
      { path: 'clientId', select: 'name email phone' },
      { path: 'agreementId', select: 'number title status total' },
    ]);
    const otherLeads = !lead.email ? [] : await Lead.find({ email: lead.email, _id: { $ne: lead._id } }).select('status createdAt details source').sort({ createdAt: -1 }).lean();
    const existingUser = lead.clientId || !lead.email ? null : await User.findOne({ email: lead.email }).select('name email role').lean();
    res.json({ ...lead.toObject(), status: lead.stage(), otherLeads, existingUser });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/leads/manual: lead from a call, WhatsApp, referral, Instagram...
router.post('/manual', async (req, res) => {
  try {
    const by = await adminName(req);
    const lead = new Lead({ source: SOURCES.includes(req.body.source) ? req.body.source : 'manual' });
    applyEdits(lead, { ...req.body, email: req.body.email });
    if (!lead.followUpAt) lead.followUpAt = new Date();
    lead.log('system', `Added manually (${lead.source})`, by);
    if (asString(req.body.note)) lead.log('note', asString(req.body.note, 3000), by);
    await lead.save();
    res.status(201).json(lead);
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/leads/:id: edit details / status / value / follow-up
router.put('/:id', async (req, res) => {
  try {
    const lead = await load(req, res);
    if (!lead) return;
    const by = await adminName(req);
    const prevFollow = lead.followUpAt?.getTime() || null;
    applyEdits(lead, req.body);
    if (req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
      setStatus(lead, req.body.status, by, asString(req.body.lostReason, 300));
    }
    const nextFollow = lead.followUpAt?.getTime() || null;
    if (req.body.followUpAt !== undefined && prevFollow !== nextFollow) {
      lead.log('system', nextFollow ? `Follow-up set for ${lead.followUpAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}` : 'Follow-up cleared', by);
    }
    await lead.save();
    res.json({ ...lead.toObject(), status: lead.stage() });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/leads/:id/activity  { type, text, followUpAt? }
router.post('/:id/activity', async (req, res) => {
  try {
    const lead = await load(req, res);
    if (!lead) return;
    const type = ACTIVITY_TYPES.includes(req.body.type) && !['status', 'system'].includes(req.body.type) ? req.body.type : 'note';
    const text = asString(req.body.text, 3000);
    if (!text) return res.status(400).json({ message: 'Write something first' });
    const by = await adminName(req);
    lead.log(type, text, by);
    if (type !== 'note') {
      lead.lastContactedAt = new Date();
      if (lead.stage() === 'new') setStatus(lead, 'contacted', by);
    }
    if (req.body.followUpAt !== undefined) lead.followUpAt = dateOrNull(req.body.followUpAt);
    await lead.save();
    res.json({ ...lead.toObject(), status: lead.stage() });
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/leads/:id/activity/:activityId (only own notes, not system history)
router.delete('/:id/activity/:activityId', async (req, res) => {
  try {
    const lead = await load(req, res);
    if (!lead) return;
    const item = lead.activity.id(req.params.activityId);
    if (!item) return res.status(404).json({ message: 'Not found' });
    if (['status', 'system'].includes(item.type)) return res.status(400).json({ message: 'History entries cannot be deleted' });
    item.deleteOne();
    await lead.save();
    res.json({ ...lead.toObject(), status: lead.stage() });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/leads/:id/convert: create (or link) a Client Portal account for this lead
router.post('/:id/convert', async (req, res) => {
  try {
    const lead = await load(req, res);
    if (!lead) return;
    const by = await adminName(req);
    if (!lead.email) return res.status(400).json({ message: "Add the lead's email address first: the portal invite is sent by email" });
    let user = await User.findOne({ email: lead.email });
    let created = false;
    if (user && user.role !== 'client') return res.status(409).json({ message: 'This email belongs to an admin account' });

    if (!user) {
      const token = crypto.randomBytes(32).toString('hex');
      user = new User({
        name: lead.name || lead.email.split('@')[0],
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        role: 'client',
        password: crypto.randomBytes(24).toString('hex'), // unusable until they set their own
        resetPasswordToken: User.hashToken(token),
        resetPasswordExpires: Date.now() + 7 * 86400000, // invite valid for 7 days
      });
      await user.save();
      created = true;
      sendMail({
        to: user.email,
        subject: `Your ${agency.name} Client Portal account`,
        heading: `Welcome to ${escapeHtml(agency.name)}, ${escapeHtml(user.name)}!`,
        body: `<p>We have created your Client Portal account. Here you can review and sign agreements, pay invoices and follow your project's progress.</p><p>Click below to set your password. The link is valid for 7 days.</p>`,
        ctaText: 'Set my password',
        ctaUrl: portal(`/reset-password?token=${token}`),
      });
    }

    lead.clientId = user._id;
    if (['new', 'contacted', 'qualified'].includes(lead.stage())) setStatus(lead, 'proposal', by);
    lead.log('system', created ? 'Client Portal account created and invite emailed' : 'Linked to existing client account', by);
    await lead.save();
    res.json({ lead: { ...lead.toObject(), status: lead.stage() }, client: { _id: user._id, name: user.name, email: user.email }, created });
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/leads/:id
router.delete('/:id', async (req, res) => {
  try {
    const lead = await load(req, res);
    if (!lead) return;
    await lead.deleteOne();
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
