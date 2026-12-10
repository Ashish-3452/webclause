const express = require('express');
const Lead = require('../models/Lead');
const router = express.Router();
const Project = require('../models/Project');
const Agreement = require('../models/Agreement');
const { AWAITING_CLIENT } = require('../models/Agreement');
const authMiddleware = require('../middleware/auth');
const Invoice = require('../models/Invoice');
const { OPEN_STATUSES } = require('../models/Invoice');
const razorpay = require('../utils/razorpay');
const agencyConfig = require('../config/agency');
const {
  recordPayment,
  paymentInfo,
  createMilestoneInvoice,
  toClientView: invoiceClientView,
} = require('../utils/invoiceService');
const {
  toClientView,
  clientIp,
  notify,
  str,
  isId,
  validateSignatureImage,
} = require('../utils/agreementService');

// Only logged-in clients can use these routes
router.use(authMiddleware, (req, res, next) => {
  if (req.user.role !== 'client') return res.status(403).json({ message: 'Access denied' });
  next();
});

const fail = (res, err) => {
  console.error('[client]', err);
  res.status(500).json({ message: 'Server error' });
};

// ================= PROJECTS =================

router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find({ clientId: req.user.id }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    fail(res, err);
  }
});

router.get('/projects/:id', async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(404).json({ message: 'Project not found' });
    const project = await Project.findOne({ _id: req.params.id, clientId: req.user.id });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) {
    fail(res, err);
  }
});

// ================= AGREEMENTS =================
// Drafts are never visible to the client.

const findOwn = async (req, res) => {
  if (!isId(req.params.id)) {
    res.status(404).json({ message: 'Agreement not found' });
    return null;
  }
  await Agreement.expireOverdue({ _id: req.params.id, clientId: req.user.id });
  const a = await Agreement.findOne({ _id: req.params.id, clientId: req.user.id, status: { $ne: 'draft' } });
  if (!a) res.status(404).json({ message: 'Agreement not found' });
  return a;
};

// GET /api/client/agreements
router.get('/agreements', async (req, res) => {
  try {
    await Agreement.expireOverdue({ clientId: req.user.id });
    const agreements = await Agreement.find({ clientId: req.user.id, status: { $ne: 'draft' } })
      .select('number title status total currency validUntil sentAt signedAt countersignedAt createdAt updatedAt version projectId')
      .sort({ createdAt: -1 });
    res.json(agreements);
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/client/agreements/:id — opening it marks it "viewed"
router.get('/agreements/:id', async (req, res) => {
  try {
    const a = await findOwn(req, res);
    if (!a) return;
    if (a.status === 'sent') {
      a.status = 'viewed';
      a.viewedAt = new Date();
      a.addEvent('viewed', { actor: 'client', byName: a.clientDetails?.name, ip: clientIp(req) });
      await a.save();
    }
    res.json(toClientView(a));
  } catch (err) {
    fail(res, err);
  }
});

// CRM automation: a signed agreement means the deal is won
const markLeadWon = async (a) => {
  const email = (a.clientDetails?.email || '').toLowerCase();
  const or = [{ clientId: a.clientId }];
  if (email) or.push({ email });
  const lead = await Lead.findOne({ $or: or, status: { $in: Lead.OPEN_STATUSES } }).sort({ createdAt: -1 });
  if (!lead) return;
  lead.status = 'won';
  lead.wonAt = new Date();
  lead.followUpAt = null;
  lead.value = a.total || lead.value;
  lead.agreementId = a._id;
  if (!lead.clientId) lead.clientId = a.clientId;
  lead.log('status', `Won: client signed agreement ${a.number}`, 'System');
  await lead.save();
};

// PUT /api/client/agreements/:id/sign
router.put('/agreements/:id/sign', async (req, res) => {
  try {
    const a = await findOwn(req, res);
    if (!a) return;
    if (!AWAITING_CLIENT.includes(a.status)) {
      return res.status(409).json({
        message: a.status === 'expired' ? 'This offer has expired. Please contact us for a fresh agreement.' : `This agreement cannot be signed (status: ${a.status})`,
      });
    }
    if (req.body.consent !== true)
      return res.status(400).json({ message: 'Please confirm that you have read and agree to the terms' });
    const name = str(req.body.name, 200);
    if (name.length < 2) return res.status(400).json({ message: 'Please type your full name' });
    const imageError = validateSignatureImage(req.body.signature);
    if (imageError) return res.status(400).json({ message: imageError });

    const ip = clientIp(req);
    a.clientSignature = {
      name,
      designation: str(req.body.designation, 200),
      image: req.body.signature,
      ip,
      userAgent: str(req.get('user-agent'), 300),
      signedAt: new Date(),
    };
    a.documentHash = a.computeHash(); // tamper-evident fingerprint of what was signed
    a.status = 'signed';
    a.signedAt = new Date();
    a.addEvent('signed', { actor: 'client', byName: name, ip });
    await a.save();

    notify.signedByClient(a); // fire & forget
    markLeadWon(a).catch((e) => console.error('[client] lead won', e));

    // Business automation: raise the advance (first milestone) invoice right away,
    // so the client can pay immediately while motivation is highest.
    let advanceInvoiceId = null;
    const first = a.paymentSchedule.find((m) => m.amount > 0);
    if (first) {
      try {
        advanceInvoiceId = (await createMilestoneInvoice(a, first, { byName: 'System' })).invoice._id;
      } catch (e) {
        console.error('[client] advance invoice', e);
      }
    }
    const fresh = await Agreement.findById(a._id);
    res.json({ ...toClientView(fresh), advanceInvoiceId });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/client/agreements/:id/request-changes
router.post('/agreements/:id/request-changes', async (req, res) => {
  try {
    const a = await findOwn(req, res);
    if (!a) return;
    if (!AWAITING_CLIENT.includes(a.status))
      return res.status(409).json({ message: 'Changes can only be requested before signing' });
    const message = str(req.body.message, 3000);
    if (message.length < 5) return res.status(400).json({ message: 'Please describe the changes you need' });

    a.status = 'changes_requested';
    a.changeRequest = message;
    a.addEvent('changes_requested', { actor: 'client', byName: a.clientDetails?.name, note: message, ip: clientIp(req) });
    await a.save();

    notify.changesRequested(a);
    res.json(toClientView(a));
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/client/agreements/:id/decline
router.post('/agreements/:id/decline', async (req, res) => {
  try {
    const a = await findOwn(req, res);
    if (!a) return;
    if (!AWAITING_CLIENT.includes(a.status))
      return res.status(409).json({ message: 'This agreement can no longer be declined' });

    a.status = 'declined';
    a.declinedAt = new Date();
    a.declineReason = str(req.body.reason, 3000);
    a.addEvent('declined', { actor: 'client', byName: a.clientDetails?.name, note: a.declineReason, ip: clientIp(req) });
    await a.save();

    notify.declined(a);
    res.json(toClientView(a));
  } catch (err) {
    fail(res, err);
  }
});

// ================= INVOICES & PAYMENTS =================
// Drafts are never visible to the client.

const findOwnInvoice = async (req, res) => {
  const inv = isId(req.params.id)
    ? await Invoice.findOne({ _id: req.params.id, clientId: req.user.id, status: { $ne: 'draft' } })
    : null;
  if (!inv) res.status(404).json({ message: 'Invoice not found' });
  return inv;
};

// GET /api/client/invoices
router.get('/invoices', async (req, res) => {
  try {
    const invoices = await Invoice.find({ clientId: req.user.id, status: { $ne: 'draft' } })
      .select('number title status total amountPaid dueDate issueDate paidAt createdAt agreementId projectId')
      .sort({ createdAt: -1 });
    res.json({ invoices, payment: paymentInfo() });
  } catch (err) {
    fail(res, err);
  }
});

// GET /api/client/invoices/:id
router.get('/invoices/:id', async (req, res) => {
  try {
    const inv = await findOwnInvoice(req, res);
    if (!inv) return;
    res.json({ ...invoiceClientView(inv), payment: paymentInfo() });
  } catch (err) {
    fail(res, err);
  }
});

// POST /api/client/invoices/:id/pay — create a Razorpay order for the balance due
router.post('/invoices/:id/pay', async (req, res) => {
  try {
    if (!razorpay.isEnabled())
      return res.status(503).json({ message: 'Online payment is not available yet. Please use UPI / bank transfer shown on the invoice.' });
    const inv = await findOwnInvoice(req, res);
    if (!inv) return;
    if (!OPEN_STATUSES.includes(inv.status) || !(inv.amountDue > 0))
      return res.status(409).json({ message: inv.status === 'paid' ? 'This invoice is already paid' : 'This invoice cannot be paid' });

    const order = await razorpay.createOrder({
      amount: inv.amountDue,
      receipt: inv.number.slice(0, 40),
      notes: { invoiceId: String(inv._id), invoiceNumber: inv.number },
    });
    inv.razorpayOrderIds.push(order.id);
    await inv.save();

    res.json({
      keyId: razorpay.keyId(),
      orderId: order.id,
      amount: order.amount, // paise
      currency: order.currency,
      name: agencyConfig.name,
      description: `${inv.number} · ${inv.title || 'Invoice'}`.slice(0, 250),
      prefill: { name: inv.clientDetails?.name, email: inv.clientDetails?.email, contact: inv.clientDetails?.phone },
      notes: { invoiceId: String(inv._id) },
    });
  } catch (err) {
    console.error('[client] pay', err);
    res.status(502).json({ message: 'Could not start the payment. Please try again in a minute.' });
  }
});

// POST /api/client/invoices/:id/verify — called by Checkout after a successful payment
router.post('/invoices/:id/verify', async (req, res) => {
  try {
    const inv = await findOwnInvoice(req, res);
    if (!inv) return;
    const orderId = str(req.body.razorpay_order_id, 100);
    const paymentId = str(req.body.razorpay_payment_id, 100);
    const signature = str(req.body.razorpay_signature, 200);

    if (!inv.razorpayOrderIds.includes(orderId) || !razorpay.verifyPaymentSignature({ orderId, paymentId, signature }))
      return res.status(400).json({ message: 'Payment verification failed. If money was deducted, it will be confirmed automatically or refunded.' });

    // Never trust the browser for the amount: ask Razorpay what was actually paid
    const payment = await razorpay.fetchPayment(paymentId);
    if (payment.order_id !== orderId) return res.status(400).json({ message: 'Payment does not match this invoice' });
    if (payment.status !== 'captured') {
      return res.status(202).json({ pending: true, message: 'Payment received and is being confirmed by the bank. This page will update shortly.' });
    }

    const { invoice } = await recordPayment(
      inv,
      { amount: payment.amount / 100, method: 'razorpay', reference: paymentId, razorpayOrderId: orderId, razorpayPaymentId: paymentId, note: payment.method || '' },
      { actor: 'client', byName: 'Razorpay' }
    );
    res.json({ ...invoiceClientView(invoice), payment: paymentInfo() });
  } catch (err) {
    console.error('[client] verify', err);
    res.status(502).json({ message: 'We could not confirm the payment right now. It will be updated automatically. Please do not pay again.' });
  }
});

module.exports = router;
