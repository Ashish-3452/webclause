const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Invoice = require('../models/Invoice');
const Agreement = require('../models/Agreement');
const Ticket = require('../models/Ticket');
const authMiddleware = require('../middleware/auth');
const { asString, isEmail } = require('../utils/security');
const { isId } = require('../utils/agreementService');
const { findOrCreateClient, newInviteToken, sendInvite } = require('../utils/clientAccounts');

router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const fail = (res, err) => {
  if (err.status) return res.status(err.status).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'Another account already uses this email' });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: 'Please check the details' });
  console.error('[clients]', err);
  res.status(500).json({ message: 'Server error' });
};

const PUBLIC_FIELDS = 'name email phone company createdAt resetPasswordExpires lastLoginAt';
const view = (u, extra = {}) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  company: u.company,
  createdAt: u.createdAt,
  lastLoginAt: u.lastLoginAt || null,
  // Invited but never signed in: the set-password link is still unused
  invitePending: Boolean(u.resetPasswordExpires) && !u.lastLoginAt,
  ...extra,
});

const OPEN = ['sent', 'partially_paid'];
const ACTIVE_TICKETS = ['open', 'in_progress', 'waiting_on_client'];

// GET /api/clients: every client with their numbers, for the admin list
router.get('/', async (req, res) => {
  try {
    const [users, projects, invoices, agreements, tickets] = await Promise.all([
      User.find({ role: 'client' }).select(PUBLIC_FIELDS).sort({ createdAt: -1 }).lean(),
      Project.aggregate([{ $group: { _id: '$clientId', total: { $sum: 1 }, active: { $sum: { $cond: [{ $ne: ['$status', 'completed'] }, 1, 0] } } } }]),
      Invoice.aggregate([
        { $match: { status: { $nin: ['draft', 'cancelled'] } } },
        {
          $group: {
            _id: '$clientId',
            billed: { $sum: '$total' },
            paid: { $sum: '$amountPaid' },
            due: { $sum: { $cond: [{ $in: ['$status', OPEN] }, { $subtract: ['$total', '$amountPaid'] }, 0] } },
            last: { $max: '$updatedAt' },
          },
        },
      ]),
      Agreement.aggregate([{ $match: { status: { $in: ['sent', 'viewed'] } } }, { $group: { _id: '$clientId', n: { $sum: 1 } } }]),
      Ticket.aggregate([{ $match: { status: { $in: ACTIVE_TICKETS } } }, { $group: { _id: '$clientId', n: { $sum: 1 } } }]),
    ]);
    const by = (rows) => new Map(rows.map((r) => [String(r._id), r]));
    const [p, i, a, t] = [by(projects), by(invoices), by(agreements), by(tickets)];
    res.json(
      users.map((u) => {
        const id = String(u._id);
        return view(u, {
          projects: p.get(id)?.total || 0,
          activeProjects: p.get(id)?.active || 0,
          billed: i.get(id)?.billed || 0,
          paid: i.get(id)?.paid || 0,
          due: Math.max(Math.round((i.get(id)?.due || 0) * 100) / 100, 0),
          toSign: a.get(id)?.n || 0,
          openTickets: t.get(id)?.n || 0,
          lastActivity: i.get(id)?.last || u.createdAt,
        });
      })
    );
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/clients: create a portal account and email the set-password invite
router.post('/', async (req, res) => {
  try {
    const b = req.body || {};
    const email = asString(b.email, 254).toLowerCase();
    const name = asString(b.name, 120);
    if (!name) return res.status(400).json({ message: 'Enter the client name' });
    if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email address: the invite is sent there' });
    const { user, created, token } = await findOrCreateClient({ name, email, phone: asString(b.phone, 20), company: asString(b.company, 120) });
    if (!created) return res.status(409).json({ message: 'A client with this email already exists', client: view(user) });
    if (b.sendInvite !== false) sendInvite(user, token);
    res.status(201).json(view(user));
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/clients/:id/invite: send a fresh set-password link
router.post('/:id/invite', async (req, res) => {
  try {
    const user = isId(req.params.id) ? await User.findOne({ _id: req.params.id, role: 'client' }) : null;
    if (!user) return res.status(404).json({ message: 'Client not found' });
    const token = await newInviteToken(user);
    sendInvite(user, token);
    res.json({ message: `Invite sent to ${user.email}` });
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/clients/:id
router.put('/:id', async (req, res) => {
  try {
    const client = isId(req.params.id) ? await User.findOne({ _id: req.params.id, role: 'client' }) : null;
    if (!client) return res.status(404).json({ message: 'Client not found' });
    const b = req.body || {};
    if (b.name !== undefined) {
      const name = asString(b.name, 120);
      if (!name) return res.status(400).json({ message: 'Name cannot be empty' });
      client.name = name;
    }
    if (b.email !== undefined) {
      const email = asString(b.email, 254).toLowerCase();
      if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email address' });
      if (email !== client.email && (await User.exists({ email }))) return res.status(409).json({ message: 'Another account already uses this email' });
      client.email = email;
    }
    if (b.phone !== undefined) client.phone = asString(b.phone, 20);
    if (b.company !== undefined) client.company = asString(b.company, 120);
    await client.save();
    res.json({ message: 'Client updated', client: view(client) });
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/clients/:id: only for accounts with no business records (invoices are legal records)
router.delete('/:id', async (req, res) => {
  try {
    const client = isId(req.params.id) ? await User.findOne({ _id: req.params.id, role: 'client' }) : null;
    if (!client) return res.status(404).json({ message: 'Client not found' });
    const [inv, agr, prj] = await Promise.all([
      Invoice.countDocuments({ clientId: client._id, status: { $ne: 'draft' } }),
      Agreement.countDocuments({ clientId: client._id, status: { $ne: 'draft' } }),
      Project.countDocuments({ clientId: client._id }),
    ]);
    if (inv || agr || prj)
      return res.status(409).json({
        message: `This client has ${[inv && `${inv} invoice(s)`, agr && `${agr} agreement(s)`, prj && `${prj} project(s)`].filter(Boolean).join(', ')}. Those records must be kept, so the account cannot be deleted.`,
      });
    await client.deleteOne();
    res.json({ message: 'Client removed' });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
