const express = require('express');
const router = express.Router();
const Agreement = require('../models/Agreement');
const { EDITABLE_STATUSES, AWAITING_CLIENT, LOCKED_STATUSES } = require('../models/Agreement');
const User = require('../models/User');
const Project = require('../models/Project');
const authMiddleware = require('../middleware/auth');
const { templates } = require('../config/agreementTemplates');
const agency = require('../config/agency');
const {
  pickEditableFields,
  validateForSending,
  nextNumber,
  agencySnapshot,
  clientIp,
  notify,
  str,
  isId,
  validateSignatureImage,
} = require('../utils/agreementService');

// ---------- Admin only ----------
router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const adminName = async (req) => {
  const u = await User.findById(req.user.id).select('name');
  return u?.name || 'Admin';
};

const fail = (res, err) => {
  console.error('[agreements]', err);
  if (err.name === 'ValidationError' || err.name === 'CastError')
    return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Server error' });
};

// Load agreement by id or reply 404
const load = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(404).json({ message: 'Agreement not found' });
    return null;
  }
  const a = await Agreement.findById(req.params.id);
  if (!a) res.status(404).json({ message: 'Agreement not found' });
  return a;
};

const clientDetailsFromUser = (user, existing = {}) => ({
  name: existing.name || user?.name || '',
  email: existing.email || user?.email || '',
  phone: existing.phone || user?.phone || '',
  company: existing.company || user?.company || '',
  address: existing.address || '',
  gstin: existing.gstin || '',
});

// GET /api/agreements/templates
router.get('/templates', (req, res) => res.json(templates));

// GET /api/agreements/agency — details printed on agreements
router.get('/agency', (req, res) => res.json(agencySnapshot()));

// GET /api/agreements — list + summary stats
router.get('/', async (req, res) => {
  try {
    await Agreement.expireOverdue();
    const agreements = await Agreement.find()
      .select('-events -terms -clientSignature.image -agencySignature.image')
      .populate('clientId', 'name email company')
      .populate('projectId', 'title')
      .sort({ updatedAt: -1 });

    const sum = (list) => list.reduce((s, a) => s + (a.total || 0), 0);
    const by = (statuses) => agreements.filter((a) => statuses.includes(a.status));
    const stats = {
      total: agreements.length,
      awaitingClient: by(AWAITING_CLIENT).length,
      needsAction: by(['changes_requested', 'signed']).length,
      active: by(['active']).length,
      pipelineValue: sum(by(AWAITING_CLIENT)),
      contractedValue: sum(by(['signed', 'active', 'completed'])),
    };
    res.json({ agreements, stats });
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/agreements/:id — full agreement with integrity check
router.get('/:id', async (req, res) => {
  try {
    if (isId(req.params.id)) await Agreement.expireOverdue({ _id: req.params.id });
    const a = await load(req, res);
    if (!a) return;
    await a.populate([
      { path: 'clientId', select: 'name email phone company' },
      { path: 'projectId', select: 'title status' },
      { path: 'parentId', select: 'number version title' },
    ]);
    const out = a.toObject();
    out.agencyDetails = out.agencyDetails || agencySnapshot();
    out.integrity = a.documentHash ? (a.computeHash() === a.documentHash ? 'verified' : 'mismatch') : 'not_signed';
    // Other versions of the same agreement family
    const rootId = a.parentId?._id || a._id;
    out.versions = await Agreement.find({ $or: [{ _id: rootId }, { parentId: rootId }] })
      .select('number version status createdAt')
      .sort({ version: 1 });
    res.json(out);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements — create draft
router.post('/', async (req, res) => {
  try {
    const fields = pickEditableFields(req.body);
    if (!fields.title || !fields.clientId)
      return res.status(400).json({ message: 'Title and client are required' });

    const client = await User.findById(fields.clientId);
    if (!client || client.role !== 'client') return res.status(400).json({ message: 'Client not found' });

    const a = new Agreement({ ...fields, status: 'draft' });
    a.clientDetails = clientDetailsFromUser(client, fields.clientDetails);
    a.number = await nextNumber();
    a.recalculate();
    a.addEvent('created', { actor: 'admin', byName: await adminName(req) });
    await a.save();
    res.status(201).json(a);
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/agreements/:id — edit (only while draft / changes requested)
router.put('/:id', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    const fields = pickEditableFields(req.body);

    // Internal notes can be updated at any time
    const onlyNotes = Object.keys(fields).every((k) => k === 'internalNotes');
    if (!onlyNotes && !EDITABLE_STATUSES.includes(a.status)) {
      return res.status(409).json({
        message: LOCKED_STATUSES.includes(a.status)
          ? 'This agreement is signed and locked. Create an amendment to change it.'
          : 'Recall this agreement to draft before editing it.',
      });
    }

    if (fields.clientId && String(fields.clientId) !== String(a.clientId)) {
      const client = await User.findById(fields.clientId);
      if (!client || client.role !== 'client') return res.status(400).json({ message: 'Client not found' });
      fields.clientDetails = clientDetailsFromUser(client, fields.clientDetails);
    }

    Object.assign(a, fields);
    a.recalculate();
    if (!onlyNotes) a.addEvent('edited', { actor: 'admin', byName: await adminName(req) });
    await a.save();
    res.json(a);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/send — send (or re-send) to client for signature
router.post('/:id/send', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    if (![...EDITABLE_STATUSES, ...AWAITING_CLIENT, 'expired'].includes(a.status))
      return res.status(409).json({ message: `Cannot send an agreement that is ${a.status}` });

    if (a.status === 'expired' && (!a.validUntil || a.validUntil < new Date())) a.validUntil = null;
    if (!a.validUntil) {
      const d = new Date();
      d.setDate(d.getDate() + 14);
      a.validUntil = d;
    }
    if (!a.number) a.number = await nextNumber();
    a.recalculate();

    const errors = validateForSending(a);
    if (errors.length) return res.status(400).json({ message: errors.join('. '), errors });

    const resend = AWAITING_CLIENT.includes(a.status);
    a.agencyDetails = agencySnapshot();
    a.status = 'sent';
    a.sentAt = new Date();
    a.changeRequest = '';
    a.addEvent(resend ? 'resent' : 'sent', { actor: 'admin', byName: await adminName(req) });
    await a.save();

    const emailed = await notify.sentToClient(a);
    res.json({ agreement: a, emailed });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/recall — pull back to draft for editing
router.post('/:id/recall', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    if (![...AWAITING_CLIENT, 'changes_requested', 'expired', 'declined'].includes(a.status))
      return res.status(409).json({ message: `Cannot recall an agreement that is ${a.status}` });
    a.status = 'draft';
    a.addEvent('recalled', { actor: 'admin', byName: await adminName(req) });
    await a.save();
    res.json(a);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/countersign — agency signs after client → active
router.post('/:id/countersign', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    if (a.status !== 'signed' || !a.clientSignature)
      return res.status(409).json({ message: 'Only agreements signed by the client can be countersigned' });
    if (a.documentHash && a.computeHash() !== a.documentHash)
      return res.status(409).json({ message: 'Document integrity check failed. Content changed after client signed.' });

    const name = str(req.body.name, 200);
    if (!name) return res.status(400).json({ message: 'Signatory name is required' });
    const imageError = validateSignatureImage(req.body.signature);
    if (imageError) return res.status(400).json({ message: imageError });

    a.agencySignature = {
      name,
      designation: str(req.body.designation, 200) || agency.signatoryDesignation,
      image: req.body.signature,
      ip: clientIp(req),
      userAgent: str(req.get('user-agent'), 300),
      signedAt: new Date(),
    };
    a.status = 'active';
    a.countersignedAt = new Date();
    a.addEvent('countersigned', { actor: 'admin', byName: name, ip: clientIp(req) });
    await a.save();

    // Business automation: kick off the linked project
    if (a.projectId) {
      await Project.updateOne({ _id: a.projectId, status: 'inquiry' }, { status: 'in-progress' });
    }

    const emailed = await notify.countersigned(a);
    res.json({ agreement: a, emailed });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/complete
router.post('/:id/complete', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    const legacySigned = a.status === 'signed' && !a.clientSignature; // signed in the old system
    if (a.status !== 'active' && !legacySigned)
      return res.status(409).json({ message: 'Only active agreements can be marked completed' });
    a.status = 'completed';
    a.completedAt = new Date();
    a.addEvent('completed', { actor: 'admin', byName: await adminName(req) });
    await a.save();
    res.json(a);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/cancel
router.post('/:id/cancel', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    if (['completed', 'cancelled'].includes(a.status))
      return res.status(409).json({ message: `Agreement is already ${a.status}` });
    a.status = 'cancelled';
    a.cancelledAt = new Date();
    a.cancelReason = str(req.body.reason, 2000);
    a.addEvent('cancelled', { actor: 'admin', byName: await adminName(req), note: a.cancelReason });
    await a.save();
    res.json(a);
  } catch (err) {
    fail(res, err);
  }
});

// Copy the editable content of an agreement into a new draft
const copyContent = (src) => ({
  title: src.title,
  clientId: src.clientId,
  projectId: src.projectId,
  template: src.template,
  clientDetails: src.clientDetails,
  scopeOfWork: src.scopeOfWork,
  deliverables: src.deliverables,
  exclusions: src.exclusions,
  timeline: src.timeline,
  revisionRounds: src.revisionRounds,
  supportMonths: src.supportMonths,
  lineItems: src.lineItems,
  discount: src.discount,
  taxRate: src.taxRate,
  paymentSchedule: (src.paymentSchedule || []).map(({ label, percent, due }) => ({ label, percent, due })),
  paymentTerms: src.paymentTerms,
  terms: src.terms,
  internalNotes: src.internalNotes,
  status: 'draft',
});

// POST /api/agreements/:id/duplicate — reuse as a starting point (e.g. for another client)
router.post('/:id/duplicate', async (req, res) => {
  try {
    const src = await load(req, res);
    if (!src) return;
    const a = new Agreement({ ...copyContent(src.toObject()), title: `${src.title} (Copy)` });
    a.number = await nextNumber();
    a.recalculate();
    a.addEvent('created', { actor: 'admin', byName: await adminName(req), note: `Duplicated from ${src.number || src._id}` });
    await a.save();
    res.status(201).json(a);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/agreements/:id/amend — new version of a signed agreement
router.post('/:id/amend', async (req, res) => {
  try {
    const src = await load(req, res);
    if (!src) return;
    if (!LOCKED_STATUSES.includes(src.status))
      return res.status(409).json({ message: 'Only signed / active / completed agreements can be amended. Edit drafts directly.' });

    const rootId = src.parentId || src._id;
    const root = src.parentId ? await Agreement.findById(rootId).select('number') : src;
    const latest = await Agreement.findOne({ $or: [{ _id: rootId }, { parentId: rootId }] })
      .sort({ version: -1 })
      .select('version');
    const version = (latest?.version || src.version || 1) + 1;

    const a = new Agreement({ ...copyContent(src.toObject()), parentId: rootId, version });
    a.number = `${root?.number || (await nextNumber())}-A${version - 1}`;
    a.recalculate();
    a.addEvent('created', { actor: 'admin', byName: await adminName(req), note: `Amendment of ${src.number}` });
    await a.save();
    res.status(201).json(a);
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/agreements/:id — only unsigned agreements
router.delete('/:id', async (req, res) => {
  try {
    const a = await load(req, res);
    if (!a) return;
    if (a.clientSignature || LOCKED_STATUSES.includes(a.status) || AWAITING_CLIENT.includes(a.status)) {
      return res.status(409).json({
        message: 'Signed or pending agreements cannot be deleted (legal record). Cancel it instead.',
      });
    }
    await a.deleteOne();
    res.json({ message: 'Agreement deleted' });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
