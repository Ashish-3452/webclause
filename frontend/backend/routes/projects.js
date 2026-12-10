const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const agency = require('../config/agency');
const { sendMail, escapeHtml } = require('../utils/mailer');
const { asString } = require('../utils/security');
const { isId } = require('../utils/agreementService');

const STATUSES = ['inquiry', 'in-progress', 'completed', 'on-hold'];
const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;

router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const fail = (res, err) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: 'Please check the project details' });
  console.error('[projects]', err);
  res.status(500).json({ message: 'Server error' });
};

const dateOrNull = (v) => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d;
};

// Only known fields, trimmed and size-limited
const clean = (b) => {
  const out = {};
  if (b.title !== undefined) out.title = asString(b.title, 200);
  if (b.description !== undefined) out.description = asString(b.description, 3000);
  if (STATUSES.includes(b.status)) out.status = b.status;
  if (Array.isArray(b.milestones))
    out.milestones = b.milestones
      .slice(0, 50)
      .map((m) => ({ ...(isId(m?._id) ? { _id: m._id } : {}), title: asString(m?.title, 200), completed: m?.completed === true }))
      .filter((m) => m.title);
  if (b.timeline && typeof b.timeline === 'object') out.timeline = { start: dateOrNull(b.timeline.start), end: dateOrNull(b.timeline.end) };
  return out;
};

const findClient = async (id) => (isId(id) ? User.findOne({ _id: id, role: 'client' }).select('name email') : null);

/** Tell the client when a milestone is finished or the project is delivered */
const notifyProgress = (project, client, before) => {
  if (!client?.email) return;
  const doneBefore = new Set(before.milestones.filter((m) => m.completed).map((m) => m.title));
  const newlyDone = project.milestones.filter((m) => m.completed && !doneBefore.has(m.title));
  const delivered = project.status === 'completed' && before.status !== 'completed';
  if (!newlyDone.length && !delivered) return;

  const total = project.milestones.length;
  const done = project.milestones.filter((m) => m.completed).length;
  const next = project.milestones.find((m) => !m.completed);
  sendMail({
    to: client.email,
    subject: delivered ? `🎉 ${project.title} is complete` : `Progress update: ${project.title} (${done}/${total})`,
    heading: delivered ? 'Your project is complete!' : 'Your project moved ahead',
    body: `<p>Hi ${escapeHtml(client.name.split(' ')[0])},</p>
      ${newlyDone.length ? `<p>We finished: <strong>${newlyDone.map((m) => escapeHtml(m.title)).join(', ')}</strong>.</p>` : ''}
      ${delivered ? '<p>Thank you for working with us. If you need any change, raise a support request from your Client Portal.</p>' : `<p>Progress: <strong>${done} of ${total}</strong> milestones done.${next ? ` Next up: <strong>${escapeHtml(next.title)}</strong>.` : ''}</p>`}`,
    ctaText: 'See progress',
    ctaUrl: portal(`/dashboard/projects/view?id=${project._id}`),
  });
};

// GET /api/projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find().populate('clientId', 'name email company').sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/projects
router.post('/', async (req, res) => {
  try {
    const data = clean(req.body || {});
    if (!data.title) return res.status(400).json({ message: 'Project title is required' });
    const client = await findClient(req.body.clientId);
    if (!client) return res.status(400).json({ message: 'Choose a client' });
    const project = await Project.create({ ...data, clientId: client._id });
    await project.populate('clientId', 'name email company');
    res.status(201).json(project);
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/projects/:id
router.put('/:id', async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(404).json({ message: 'Project not found' });
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    const before = { status: project.status, milestones: project.milestones.map((m) => ({ title: m.title, completed: m.completed })) };

    const data = clean(req.body || {});
    if (data.title === '') return res.status(400).json({ message: 'Project title is required' });
    if (req.body.clientId !== undefined && String(req.body.clientId) !== String(project.clientId)) {
      const client = await findClient(req.body.clientId);
      if (!client) return res.status(400).json({ message: 'Choose a client' });
      project.clientId = client._id;
    }
    project.set(data);
    await project.save();
    await project.populate('clientId', 'name email company');
    if (req.body.notify !== false) notifyProgress(project, project.clientId, before);
    res.json(project);
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(404).json({ message: 'Project not found' });
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
