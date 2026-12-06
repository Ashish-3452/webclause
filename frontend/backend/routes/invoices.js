const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');
const { OPEN_STATUSES, PAYMENT_METHODS, round2 } = require('../models/Invoice');
const Agreement = require('../models/Agreement');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const { str, isId } = require('../utils/agreementService');
const {
  nextInvoiceNumber,
  createMilestoneInvoice,
  recordPayment,
  syncMilestone,
  paymentInfo,
  invoiceAgencySnapshot,
  addDays,
  notify,
} = require('../utils/invoiceService');
const agency = require('../config/agency');

router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied' });
  next();
});

const adminName = async (req) => (await User.findById(req.user.id).select('name'))?.name || 'Admin';

const fail = (res, err) => {
  console.error('[invoices]', err);
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message });
  if (err.name === 'ValidationError' || err.name === 'CastError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Server error' });
};

const load = async (req, res) => {
  const inv = isId(req.params.id) ? await Invoice.findById(req.params.id) : null;
  if (!inv) res.status(404).json({ message: 'Invoice not found' });
  return inv;
};

const num = (v, max = 1e9) => Math.min(Math.max(Number(v) || 0, 0), max);
const dateOrNull = (v) => (v && !Number.isNaN(new Date(v).getTime()) ? new Date(v) : null);

const pickFields = (b = {}) => {
  const out = {};
  if ('title' in b) out.title = str(b.title, 300);
  if ('projectId' in b) out.projectId = isId(b.projectId) ? b.projectId : null;
  if ('lineItems' in b && Array.isArray(b.lineItems))
    out.lineItems = b.lineItems
      .map((i) => ({ description: str(i?.description, 500), quantity: num(i?.quantity, 1e5), rate: num(i?.rate, 1e8) }))
      .filter((i) => i.description || i.rate)
      .slice(0, 50);
  if ('discount' in b) out.discount = num(b.discount);
  if ('taxRate' in b) out.taxRate = num(b.taxRate, 28);
  if ('dueDate' in b) out.dueDate = dateOrNull(b.dueDate);
  if ('issueDate' in b) out.issueDate = dateOrNull(b.issueDate) || new Date();
  if ('notes' in b) out.notes = str(b.notes, 3000);
  if ('internalNotes' in b) out.internalNotes = str(b.internalNotes, 3000);
  if ('clientDetails' in b && b.clientDetails) {
    const c = b.clientDetails;
    out.clientDetails = {
      name: str(c.name, 200), email: str(c.email, 200).toLowerCase(), phone: str(c.phone, 50),
      company: str(c.company, 200), address: str(c.address, 500), gstin: str(c.gstin, 20).toUpperCase(),
    };
  }
  return out;
};

// GET /api/invoices/meta — payment configuration for the UI
router.get('/meta', (req, res) => res.json({ ...paymentInfo(), methods: PAYMENT_METHODS, dueDays: agency.invoiceDueDays }));

// GET /api/invoices — list + money stats
router.get('/', async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .select('-events')
      .populate('clientId', 'name email company')
      .populate('agreementId', 'number title')
      .sort({ createdAt: -1 });

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const open = invoices.filter((i) => OPEN_STATUSES.includes(i.status));
    const overdue = open.filter((i) => i.isOverdue);
    const payments = invoices.flatMap((i) => i.payments || []);
    const sum = (arr, f) => round2(arr.reduce((s, x) => s + f(x), 0));

    res.json({
      invoices,
      stats: {
        outstanding: sum(open, (i) => i.amountDue),
        outstandingCount: open.length,
        overdue: sum(overdue, (i) => i.amountDue),
        overdueCount: overdue.length,
        collectedThisMonth: sum(payments.filter((p) => p.paidAt >= monthStart), (p) => p.amount),
        collectedTotal: sum(payments, (p) => p.amount),
        drafts: invoices.filter((i) => i.status === 'draft').length,
      },
      payment: paymentInfo(),
    });
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/invoices/:id
router.get('/:id', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    await inv.populate([
      { path: 'clientId', select: 'name email phone company' },
      { path: 'projectId', select: 'title' },
      { path: 'agreementId', select: 'number title' },
    ]);
    res.json({ ...inv.toObject(), payment: paymentInfo() });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/invoices/from-agreement/:agreementId/:milestoneId — bill a contract milestone
router.post('/from-agreement/:agreementId/:milestoneId', async (req, res) => {
  try {
    const { agreementId, milestoneId } = req.params;
    const agreement = isId(agreementId) ? await Agreement.findById(agreementId) : null;
    if (!agreement) return res.status(404).json({ message: 'Agreement not found' });
    if (!['signed', 'active', 'completed'].includes(agreement.status))
      return res.status(409).json({ message: 'Invoices can be raised only after the client has signed the agreement' });
    const milestone = agreement.paymentSchedule.id(milestoneId);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    const { invoice, created } = await createMilestoneInvoice(agreement, milestone, {
      byName: await adminName(req),
      send: req.body.send !== false,
    });
    res.status(created ? 201 : 200).json(invoice);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/invoices — manual invoice (extra work, hosting renewal, etc.)
router.post('/', async (req, res) => {
  try {
    if (!isId(req.body.clientId)) return res.status(400).json({ message: 'Select a client' });
    const client = await User.findById(req.body.clientId);
    if (!client || client.role !== 'client') return res.status(400).json({ message: 'Client not found' });
    const fields = pickFields(req.body);
    if (!fields.lineItems?.length) return res.status(400).json({ message: 'Add at least one line item' });

    const inv = new Invoice({
      ...fields,
      clientId: client._id,
      clientDetails: {
        name: fields.clientDetails?.name || client.name,
        email: fields.clientDetails?.email || client.email,
        phone: fields.clientDetails?.phone || client.phone,
        company: fields.clientDetails?.company || client.company,
        address: fields.clientDetails?.address || '',
        gstin: fields.clientDetails?.gstin || '',
      },
      agencyDetails: invoiceAgencySnapshot(),
      dueDate: fields.dueDate || addDays(agency.invoiceDueDays),
      status: 'draft',
    });
    inv.recalculate();
    if (!(inv.total > 0)) return res.status(400).json({ message: 'Invoice total must be more than zero' });
    inv.number = await nextInvoiceNumber();
    inv.addEvent('created', { actor: 'admin', byName: await adminName(req) });
    await inv.save();
    res.status(201).json(inv);
  } catch (err) {
    fail(res, err);
  }
});

// PUT /api/invoices/:id — edit while unpaid
router.put('/:id', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    const fields = pickFields(req.body);
    const onlyNotes = Object.keys(fields).every((k) => k === 'internalNotes');
    if (!onlyNotes && (inv.payments.length || !['draft', 'sent'].includes(inv.status)))
      return res.status(409).json({ message: 'Invoices with payments (or cancelled) cannot be edited' });
    if (!onlyNotes && inv.milestoneId && ('lineItems' in fields || 'taxRate' in fields || 'discount' in fields))
      return res.status(409).json({ message: 'Amounts of a milestone invoice come from the agreement. Edit the agreement via an amendment instead.' });
    Object.assign(inv, fields);
    inv.recalculate();
    if (!(inv.total > 0)) return res.status(400).json({ message: 'Invoice total must be more than zero' });
    if (!onlyNotes) inv.addEvent('edited', { actor: 'admin', byName: await adminName(req) });
    await inv.save();
    res.json(inv);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/invoices/:id/send — issue, or send a payment reminder
router.post('/:id/send', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    if (!['draft', ...OPEN_STATUSES].includes(inv.status))
      return res.status(409).json({ message: `Cannot send a ${inv.status} invoice` });
    const reminder = inv.status !== 'draft';
    if (!reminder) {
      inv.status = 'sent';
      inv.sentAt = new Date();
      inv.issueDate = new Date();
      inv.agencyDetails = invoiceAgencySnapshot();
    }
    inv.addEvent(reminder ? 'reminder' : 'sent', { actor: 'admin', byName: await adminName(req) });
    await inv.save();
    const emailed = await notify.invoiceSent(inv);
    res.json({ invoice: inv, emailed });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/invoices/:id/payments — record an offline payment (UPI / bank / cash / cheque)
router.post('/:id/payments', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    if (!OPEN_STATUSES.includes(inv.status))
      return res.status(409).json({ message: inv.status === 'draft' ? 'Send the invoice before recording payments' : `Invoice is ${inv.status}` });
    const amount = round2(req.body.amount);
    if (!(amount > 0)) return res.status(400).json({ message: 'Enter a valid amount' });
    if (amount > inv.amountDue + 0.009)
      return res.status(400).json({ message: `Amount is more than the balance due (₹${inv.amountDue})` });
    const method = PAYMENT_METHODS.includes(req.body.method) && req.body.method !== 'razorpay' ? req.body.method : null;
    if (!method) return res.status(400).json({ message: 'Select a payment method' });
    const paidAt = dateOrNull(req.body.paidAt) || new Date();
    if (paidAt > new Date(Date.now() + 60000)) return res.status(400).json({ message: 'Payment date cannot be in the future' });

    const { invoice } = await recordPayment(
      inv,
      { amount, method, reference: str(req.body.reference, 200), note: str(req.body.note, 500), paidAt },
      { actor: 'admin', byName: await adminName(req) }
    );
    res.json(invoice);
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/invoices/:id/payments/:paymentId — undo a wrongly recorded offline payment
router.delete('/:id/payments/:paymentId', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    const p = inv.payments.id(req.params.paymentId);
    if (!p) return res.status(404).json({ message: 'Payment not found' });
    if (p.method === 'razorpay')
      return res.status(409).json({ message: 'Online payments cannot be removed here. Issue a refund from the Razorpay dashboard.' });
    p.deleteOne();
    inv.recalculate();
    if (inv.status !== 'cancelled') {
      inv.status = inv.amountPaid > 0 ? 'partially_paid' : 'sent';
      inv.paidAt = null;
    }
    inv.addEvent('payment_removed', { actor: 'admin', byName: await adminName(req), note: `₹${p.amount} via ${p.method}` });
    await inv.save();
    await syncMilestone(inv);
    res.json(inv);
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/invoices/:id/cancel
router.post('/:id/cancel', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    if (inv.payments.length) return res.status(409).json({ message: 'Invoices with payments cannot be cancelled' });
    if (inv.status === 'cancelled') return res.status(409).json({ message: 'Already cancelled' });
    inv.status = 'cancelled';
    inv.cancelledAt = new Date();
    inv.addEvent('cancelled', { actor: 'admin', byName: await adminName(req), note: str(req.body.reason, 1000) });
    await inv.save();
    await syncMilestone(inv);
    res.json(inv);
  } catch (err) {
    fail(res, err);
  }
});

// DELETE /api/invoices/:id — only drafts (issued invoices must stay for GST records)
router.delete('/:id', async (req, res) => {
  try {
    const inv = await load(req, res);
    if (!inv) return;
    if (inv.status !== 'draft') return res.status(409).json({ message: 'Only draft invoices can be deleted. Cancel it instead.' });
    await inv.deleteOne();
    if (inv.milestoneId) {
      inv.status = 'cancelled';
      await syncMilestone(inv);
    }
    res.json({ message: 'Invoice deleted' });
  } catch (err) {
    fail(res, err);
  }
});

module.exports = router;
