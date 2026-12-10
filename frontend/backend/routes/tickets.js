const express = require('express');
const router = express.Router();
const Ticket = require('../models/Ticket');
const { STATUSES, ACTIVE_STATUSES, CATEGORIES, PRIORITIES } = require('../models/Ticket');
const User = require('../models/User');
const Project = require('../models/Project');
const Counter = require('../models/Counter');
const TicketFile = require('../models/TicketFile');
const multer = require('multer');
const authMiddleware = require('../middleware/auth');
const { rateLimit, asString } = require('../utils/security');
const { sendMail, escapeHtml } = require('../utils/mailer');
const agency = require('../config/agency');

const DAY = 86400000;
const AUTO_CLOSE_DAYS = 7; // resolved tickets close themselves after this many days
const REOPEN_DAYS = 30; // a closed ticket can be reopened by a reply within this window

const isId = (v) => typeof v === 'string' && /^[a-f0-9]{24}$/i.test(v);
const portal = (path) => `${(agency.portalUrl || '').replace(/\/$/, '')}${path}`;
const LABELS = { bug: 'Something is broken', change_request: 'Change request', content_update: 'Content update', billing: 'Billing', hosting_domain: 'Hosting / domain / email', general: 'General question' };
const quote = (body) => `<blockquote style="margin:12px 0;padding:10px 14px;border-left:3px solid #6366f1;background:#f5f5ff;color:#111827;white-space:pre-line">${escapeHtml(body.slice(0, 1500))}</blockquote>`;

const fail = (res, err) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: 'Please check the details and try again' });
  console.error('[tickets]', err);
  res.status(500).json({ message: 'Server error' });
};
const bad = (message, status = 400) => Object.assign(new Error(message), { status });

const nextNumber = async () => {
  const y = new Date().getFullYear();
  return `WC-TKT-${y}-${String(await Counter.next(`ticket-${y}`)).padStart(4, '0')}`;
};

// A message needs text, unless files are attached
const messageBody = (v, hasFiles = false) => {
  const body = asString(v, 5000).trim();
  if (body.length < 2 && !hasFiles) throw bad('Please write a message');
  return body;
};

// ---------- Attachments (screenshots / PDFs) ----------
const MAX_FILE_MB = 4;
const MAX_FILES = 5;
// Checked against the file's first bytes, never the browser's claimed type (no SVG/HTML: they can carry scripts)
const SIGNATURES = [
  ['image/png', (b) => b.length > 8 && b.readUInt32BE(0) === 0x89504e47],
  ['image/jpeg', (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/gif', (b) => b.length > 6 && b.toString('ascii', 0, 4) === 'GIF8'],
  ['image/webp', (b) => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP'],
  ['application/pdf', (b) => b.length > 5 && b.toString('ascii', 0, 5) === '%PDF-'],
];
const EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'application/pdf': 'pdf' };
const sniff = (buf) => (SIGNATURES.find(([, test]) => test(buf)) || [])[0] || null;
const cleanName = (name, mime) => {
  const base = String(name || '').replace(/\.[^.]*$/, '').replace(/[^\w\- ]+/g, '').trim().slice(0, 80) || 'file';
  return `${base}.${EXT[mime]}`;
};
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 1 } }).single('file');
const fileMeta = (f) => ({ fileId: f._id, name: f.name, mime: f.mime, size: f.size });

// Attach the user's own, not-yet-used uploads to a ticket. Returns the metadata to store on the message.
const claimFiles = async (ids, userId, ticketId, internal = false) => {
  if (ids === undefined || ids === null) return [];
  if (!Array.isArray(ids)) throw bad('Invalid attachments');
  const unique = [...new Set(ids)];
  if (!unique.length) return [];
  if (unique.length > MAX_FILES) throw bad(`You can attach up to ${MAX_FILES} files per message`);
  if (!unique.every(isId)) throw bad('Invalid attachments');
  const files = await TicketFile.find({ _id: { $in: unique }, ownerId: userId, ticketId: null }).select('-data');
  if (files.length !== unique.length) throw bad('An attachment is no longer available. Please attach it again.');
  const done = await TicketFile.updateMany({ _id: { $in: unique }, ownerId: userId, ticketId: null }, { $set: { ticketId, internal } });
  if (done.modifiedCount !== unique.length) throw bad('An attachment is no longer available. Please attach it again.'); // sent twice at once
  const order = new Map(unique.map((id, i) => [id, i]));
  return files.sort((a, b) => order.get(String(a._id)) - order.get(String(b._id))).map(fileMeta);
};
const fileCount = (ids) => (Array.isArray(ids) ? ids.length : 0);
const withFiles = (body, files) => (files.length ? `${body}${body ? '\n\n' : ''}📎 ${files.length} file${files.length > 1 ? 's' : ''} attached` : body);

// Resolved tickets with no reply for a week close themselves
const autoClose = () =>
  Ticket.updateMany(
    { status: 'resolved', resolvedAt: { $lt: new Date(Date.now() - AUTO_CLOSE_DAYS * DAY) } },
    { $set: { status: 'closed', closedAt: new Date() } }
  );

const mail = {
  newToAdmin: (t, body) =>
    sendMail({
      to: agency.notifyEmail,
      subject: `🎫 ${t.priority === 'urgent' ? 'URGENT ' : ''}New support ticket ${t.number}: ${t.subject}`,
      heading: 'New support request',
      body: `<p><strong>${escapeHtml(t.clientName)}</strong> (${escapeHtml(t.clientEmail)}) opened a ticket.</p>
        <p>Type: ${escapeHtml(LABELS[t.category])} · Priority: <strong>${escapeHtml(t.priority)}</strong></p>${quote(body)}`,
      ctaText: 'Open ticket',
      ctaUrl: portal(`/admin/support/view?id=${t._id}`),
    }),
  replyToAdmin: (t, body) =>
    sendMail({
      to: agency.notifyEmail,
      subject: `💬 ${t.clientName} replied on ${t.number}: ${t.subject}`,
      heading: 'Client replied',
      body: `<p><strong>${escapeHtml(t.clientName)}</strong> wrote:</p>${quote(body)}`,
      ctaText: 'Open ticket',
      ctaUrl: portal(`/admin/support/view?id=${t._id}`),
    }),
  replyToClient: (t, body, resolved) =>
    sendMail({
      to: t.clientEmail,
      subject: `${resolved ? '✅ Resolved' : 'Reply'}: ${t.subject} [${t.number}]`,
      heading: resolved ? 'Your request has been resolved' : 'We replied to your request',
      body: `<p>Hi ${escapeHtml(t.clientName.split(' ')[0] || 'there')},</p>${quote(body)}
        <p>${resolved ? `If anything is still not right, just reply from your dashboard within ${AUTO_CLOSE_DAYS} days and we will reopen it.` : 'You can reply from your client dashboard.'}</p>`,
      ctaText: 'View conversation',
      ctaUrl: portal(`/dashboard/support/view?id=${t._id}`),
    }),
};

router.use(authMiddleware);
const clientOnly = (req, res, next) => (req.user.role === 'client' ? next() : res.status(403).json({ message: 'Access denied' }));
const adminOnly = (req, res, next) => (req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Access denied' }));

const createLimiter = rateLimit({ name: 'ticket-create', windowMs: 60 * 60 * 1000, max: 10, message: 'You have opened many tickets in the last hour. Please add details to an existing ticket or contact us on WhatsApp.' });
const replyLimiter = rateLimit({ name: 'ticket-reply', windowMs: 10 * 60 * 1000, max: 30 });
const uploadLimiter = rateLimit({ name: 'ticket-upload', windowMs: 60 * 60 * 1000, max: 60, message: 'Too many uploads. Please try again in a while.' });

const preview = (m) => (m.body || (m.attachments?.length ? '📎 Attachment' : '')).slice(0, 160);
const summarise = (t) => {
  const visible = (t.messages || []).filter((m) => !m.internal);
  const last = visible[visible.length - 1];
  return { lastMessage: last ? { author: last.author, body: preview(last), at: last.at } : null, messageCount: visible.length };
};

// ======================= FILES (client + admin) =======================

// POST /api/tickets/files — multipart "file"; returns its id to send with the next message
router.post('/files', uploadLimiter, (req, res) => {
  upload(req, res, async (err) => {
    try {
      if (err) throw bad(err.code === 'LIMIT_FILE_SIZE' ? `Files can be up to ${MAX_FILE_MB} MB` : 'Upload failed. Please try again.', err.code === 'LIMIT_FILE_SIZE' ? 413 : 400);
      if (!req.file) throw bad('Choose a file to upload');
      const mime = sniff(req.file.buffer);
      if (!mime) throw bad('Only images (PNG, JPG, GIF, WebP) and PDF files can be attached', 415);
      // Forget uploads that were never sent with a message
      TicketFile.deleteMany({ ticketId: null, createdAt: { $lt: new Date(Date.now() - DAY) } }).catch(() => {});
      const f = await TicketFile.create({ ownerId: req.user.id, name: cleanName(req.file.originalname, mime), mime, size: req.file.size, data: req.file.buffer });
      res.status(201).json({ file: fileMeta(f) });
    } catch (e) {
      fail(res, e);
    }
  });
});

// GET /api/tickets/files/:id — the ticket's client (not internal files) or an admin
router.get('/files/:id', async (req, res) => {
  try {
    const f = isId(req.params.id) ? await TicketFile.findById(req.params.id) : null;
    let ok = false;
    if (f) {
      if (String(f.ownerId) === String(req.user.id)) ok = true;
      else if (req.user.role === 'admin') ok = !!f.ticketId;
      else if (f.ticketId && !f.internal) ok = !!(await Ticket.exists({ _id: f.ticketId, clientId: req.user.id }));
    }
    if (!ok) throw bad('File not found', 404);
    res.set({
      'Content-Type': f.mime,
      'Content-Length': f.size,
      'Content-Disposition': `${f.mime === 'application/pdf' ? 'attachment' : 'inline'}; filename="${f.name}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, max-age=86400',
      'Content-Security-Policy': "default-src 'none'",
    });
    res.send(f.data);
  } catch (err) {
    fail(res, err);
  }
});

// ======================= CLIENT =======================

// GET /api/tickets/mine
router.get('/mine', clientOnly, async (req, res) => {
  try {
    await autoClose();
    const tickets = await Ticket.find({ clientId: req.user.id }).sort({ lastActivityAt: -1 }).limit(200);
    res.json({
      tickets: tickets.map((t) => {
        const v = t.toClientView();
        const { messages, ...rest } = v;
        const last = messages[messages.length - 1];
        return { ...rest, lastMessage: last ? { author: last.author, body: preview(last), at: last.at } : null, messageCount: messages.length };
      }),
      categories: CATEGORIES.map((c) => ({ value: c, label: LABELS[c] })),
    });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/tickets — client opens a ticket
router.post('/', clientOnly, createLimiter, async (req, res) => {
  try {
    const b = req.body || {};
    const subject = asString(b.subject, 200).trim();
    if (subject.length < 3) throw bad('Please add a short subject');
    const body = messageBody(b.message, fileCount(b.attachments) > 0);
    const category = CATEGORIES.includes(b.category) ? b.category : 'general';
    const priority = ['low', 'normal', 'high', 'urgent'].includes(b.priority) ? b.priority : 'normal';
    let projectId = null;
    if (isId(b.projectId) && (await Project.exists({ _id: b.projectId, clientId: req.user.id }))) projectId = b.projectId;

    const user = await User.findById(req.user.id).select('name email');
    if (!user) throw bad('Account not found', 404);
    const t = new Ticket({ number: await nextNumber(), clientId: user._id, clientName: user.name || '', clientEmail: user.email || '', projectId, subject, category, priority, status: 'open', unreadByAdmin: true });
    const attachments = await claimFiles(b.attachments, user._id, t._id);
    t.addMessage({ author: 'client', authorId: user._id, authorName: user.name, body, attachments });
    await t.save();
    mail.newToAdmin(t, withFiles(body, attachments));
    res.status(201).json({ ticket: t.toClientView() });
  } catch (err) {
    fail(res, err);
  }
});

const loadOwn = async (req) => {
  const t = isId(req.params.id) ? await Ticket.findOne({ _id: req.params.id, clientId: req.user.id }) : null;
  if (!t) throw bad('Ticket not found', 404);
  return t;
};

// GET /api/tickets/mine/:id
router.get('/mine/:id', clientOnly, async (req, res) => {
  try {
    await autoClose();
    const t = await loadOwn(req);
    if (t.unreadByClient) {
      t.unreadByClient = false;
      await t.save();
    }
    res.json({ ticket: t.toClientView(), canReply: t.status !== 'closed' || Date.now() - new Date(t.closedAt || 0) < REOPEN_DAYS * DAY });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/tickets/mine/:id/reply
router.post('/mine/:id/reply', clientOnly, replyLimiter, async (req, res) => {
  try {
    const t = await loadOwn(req);
    const body = messageBody(req.body?.message, fileCount(req.body?.attachments) > 0);
    if (t.status === 'closed' && Date.now() - new Date(t.closedAt || 0) >= REOPEN_DAYS * DAY) throw bad('This ticket was closed a while ago. Please open a new ticket.');
    const reopened = ['resolved', 'closed'].includes(t.status);
    const attachments = await claimFiles(req.body?.attachments, req.user.id, t._id);
    t.addMessage({ author: 'client', authorId: t.clientId, authorName: t.clientName, body, attachments });
    if (reopened) t.addMessage({ author: 'system', body: 'Ticket reopened by the client' });
    if (t.status !== 'in_progress') t.status = 'open';
    t.resolvedAt = null;
    t.closedAt = null;
    t.unreadByAdmin = true;
    await t.save();
    mail.replyToAdmin(t, withFiles(body, attachments));
    res.json({ ticket: t.toClientView() });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/tickets/mine/:id/close — client confirms it is sorted, with an optional rating
router.post('/mine/:id/close', clientOnly, async (req, res) => {
  try {
    const t = await loadOwn(req);
    const rating = parseInt(req.body?.rating, 10);
    if (rating >= 1 && rating <= 5) t.rating = rating;
    const feedback = asString(req.body?.feedback, 1000).trim();
    if (feedback) t.feedback = feedback;
    if (t.status !== 'closed') {
      t.status = 'closed';
      t.closedAt = new Date();
      t.resolvedAt = t.resolvedAt || new Date();
      t.addMessage({ author: 'system', body: 'Ticket closed by the client' });
      t.unreadByAdmin = true;
    }
    await t.save();
    res.json({ ticket: t.toClientView() });
  } catch (err) {
    fail(res, err);
  }
});

// ======================= ADMIN =======================

// GET /api/tickets/summary — counts for the admin sidebar badge
router.get('/summary', adminOnly, async (req, res) => {
  try {
    const [unread, active, urgent] = await Promise.all([
      Ticket.countDocuments({ unreadByAdmin: true }),
      Ticket.countDocuments({ status: { $in: ACTIVE_STATUSES } }),
      Ticket.countDocuments({ status: { $in: ACTIVE_STATUSES }, priority: 'urgent' }),
    ]);
    res.json({ unread, active, urgent });
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/tickets — admin list + stats
router.get('/', adminOnly, async (req, res) => {
  try {
    await autoClose();
    const tickets = await Ticket.find().sort({ lastActivityAt: -1 }).limit(500).lean();
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const responded = tickets.filter((t) => t.firstResponseAt && t.createdAt >= new Date(Date.now() - 90 * DAY));
    const rated = tickets.filter((t) => t.rating);
    res.json({
      tickets: tickets.map(({ messages, feedback, ...t }) => ({ ...t, ...summarise({ messages }) })),
      stats: {
        active: tickets.filter((t) => ACTIVE_STATUSES.includes(t.status)).length,
        needsReply: tickets.filter((t) => t.status === 'open').length,
        urgent: tickets.filter((t) => ACTIVE_STATUSES.includes(t.status) && t.priority === 'urgent').length,
        resolvedThisMonth: tickets.filter((t) => t.resolvedAt && t.resolvedAt >= monthStart).length,
        avgFirstResponseHours: responded.length ? Math.round((responded.reduce((s, t) => s + (t.firstResponseAt - t.createdAt), 0) / responded.length / 3600000) * 10) / 10 : null,
        avgRating: rated.length ? Math.round((rated.reduce((s, t) => s + t.rating, 0) / rated.length) * 10) / 10 : null,
        ratedCount: rated.length,
      },
      meta: { statuses: STATUSES, categories: CATEGORIES.map((c) => ({ value: c, label: LABELS[c] })), priorities: PRIORITIES },
    });
  } catch (err) {
    fail(res, err);
  }
});

const loadAny = async (req) => {
  const t = isId(req.params.id) ? await Ticket.findById(req.params.id) : null;
  if (!t) throw bad('Ticket not found', 404);
  return t;
};

// GET /api/tickets/:id — full ticket with internal notes + client context
router.get('/:id', adminOnly, async (req, res) => {
  try {
    const t = await loadAny(req);
    if (t.unreadByAdmin) {
      t.unreadByAdmin = false;
      await t.save();
    }
    const [client, projects, history] = await Promise.all([
      User.findById(t.clientId).select('name email phone company').lean(),
      Project.find({ clientId: t.clientId }).select('title status').lean(),
      Ticket.find({ clientId: t.clientId, _id: { $ne: t._id } }).select('number subject status createdAt').sort({ createdAt: -1 }).limit(10).lean(),
    ]);
    res.json({ ticket: t, client, projects, history, meta: { statuses: STATUSES, categories: CATEGORIES.map((c) => ({ value: c, label: LABELS[c] })), priorities: PRIORITIES } });
  } catch (err) {
    fail(res, err);
  }
});

const STATUS_NOTES = { open: 'Reopened', in_progress: 'We are working on this', waiting_on_client: 'Waiting for your reply', resolved: 'Marked as resolved', closed: 'Ticket closed' };

const applyStatus = (t, status) => {
  if (!STATUSES.includes(status) || status === t.status) return false;
  t.status = status;
  t.resolvedAt = status === 'resolved' ? new Date() : status === 'closed' ? t.resolvedAt || new Date() : null;
  t.closedAt = status === 'closed' ? new Date() : null;
  t.addMessage({ author: 'system', body: STATUS_NOTES[status] });
  return true;
};

// POST /api/tickets/:id/reply — { message, internal, status }
router.post('/:id/reply', adminOnly, async (req, res) => {
  try {
    const t = await loadAny(req);
    const body = messageBody(req.body?.message, fileCount(req.body?.attachments) > 0);
    const internal = req.body?.internal === true;
    const admin = await User.findById(req.user.id).select('name');
    const attachments = await claimFiles(req.body?.attachments, req.user.id, t._id, internal);
    t.addMessage({ author: 'admin', authorId: req.user.id, authorName: admin?.name || 'WebClause Support', body, internal, attachments });
    let resolved = false;
    if (!internal) {
      if (!t.firstResponseAt) t.firstResponseAt = new Date();
      const next = STATUSES.includes(req.body?.status) ? req.body.status : 'waiting_on_client';
      if (next !== t.status) {
        t.status = next;
        t.resolvedAt = next === 'resolved' ? new Date() : next === 'closed' ? t.resolvedAt || new Date() : null;
        t.closedAt = next === 'closed' ? new Date() : null;
      }
      resolved = next === 'resolved';
      t.unreadByClient = true;
    }
    t.unreadByAdmin = false;
    await t.save();
    if (!internal) mail.replyToClient(t, withFiles(body, attachments), resolved);
    res.json({ ticket: t });
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/tickets/:id — { status, priority, category }
router.put('/:id', adminOnly, async (req, res) => {
  try {
    const t = await loadAny(req);
    const b = req.body || {};
    if (PRIORITIES.includes(b.priority)) t.priority = b.priority;
    if (CATEGORIES.includes(b.category)) t.category = b.category;
    if (b.status && applyStatus(t, b.status)) t.unreadByClient = true;
    await t.save();
    res.json({ ticket: t });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/tickets/admin — log a ticket for a client (e.g. a request that came by phone)
router.post('/admin', adminOnly, async (req, res) => {
  try {
    const b = req.body || {};
    if (!isId(b.clientId)) throw bad('Choose a client');
    const client = await User.findOne({ _id: b.clientId, role: 'client' }).select('name email');
    if (!client) throw bad('Client not found', 404);
    const subject = asString(b.subject, 200).trim();
    if (subject.length < 3) throw bad('Please add a short subject');
    const body = messageBody(b.message);
    const admin = await User.findById(req.user.id).select('name');
    const t = new Ticket({
      number: await nextNumber(),
      clientId: client._id,
      clientName: client.name || '',
      clientEmail: client.email || '',
      subject,
      category: CATEGORIES.includes(b.category) ? b.category : 'general',
      priority: PRIORITIES.includes(b.priority) ? b.priority : 'normal',
      status: 'in_progress',
      unreadByAdmin: false,
      unreadByClient: true,
      firstResponseAt: new Date(),
    });
    t.addMessage({ author: 'admin', authorId: req.user.id, authorName: admin?.name || 'WebClause Support', body });
    await t.save();
    mail.replyToClient(t, body, false);
    res.status(201).json({ ticket: t });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
