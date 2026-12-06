const Counter = require('../models/Counter');
const Invoice = require('../models/Invoice');
const { round2 } = require('../models/Invoice');
const Agreement = require('../models/Agreement');
const agency = require('../config/agency');
const razorpay = require('./razorpay');
const { sendMail, escapeHtml } = require('./mailer');
const { agencySnapshot } = require('./agreementService');

// Indian financial year (April–March), required for sequential GST invoice numbering
const financialYear = (d = new Date()) => {
  const y = d.getFullYear();
  const start = d.getMonth() >= 3 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
};

const nextInvoiceNumber = async () => {
  const fy = financialYear();
  const seq = await Counter.next(`invoice-${fy}`);
  return `WC-INV-${fy}-${String(seq).padStart(4, '0')}`;
};

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const invoiceAgencySnapshot = () => ({
  ...agencySnapshot(),
  upiId: agency.upiId,
  bankDetails: agency.bankDetails,
});

const paymentInfo = () => ({
  online: razorpay.isEnabled(),
  testMode: razorpay.isTestMode(),
  upiId: agency.upiId,
  bankDetails: agency.bankDetails,
});

/**
 * Create (or return the existing) invoice for one payment milestone of an agreement.
 * The invoice total always equals the milestone amount agreed in the contract.
 */
const createMilestoneInvoice = async (agreement, milestone, { byName = 'System', send = true } = {}) => {
  if (milestone.invoiceId) {
    const existing = await Invoice.findById(milestone.invoiceId);
    if (existing && existing.status !== 'cancelled') return { invoice: existing, created: false };
  }
  if (!(milestone.amount > 0)) throw Object.assign(new Error('Milestone amount is zero'), { status: 400 });

  const taxRate = Number(agreement.taxRate) || 0;
  const taxable = round2((milestone.amount * 100) / (100 + taxRate));
  const invoice = new Invoice({
    clientId: agreement.clientId?._id || agreement.clientId,
    projectId: agreement.projectId?._id || agreement.projectId || null,
    agreementId: agreement._id,
    milestoneId: milestone._id,
    clientDetails: agreement.clientDetails,
    agencyDetails: invoiceAgencySnapshot(),
    title: `${milestone.label} — ${agreement.title}`,
    lineItems: [
      {
        description: `${milestone.label} (${milestone.percent}% of ${agreement.number || 'agreement'})${milestone.due ? ` · ${milestone.due}` : ''}`,
        quantity: 1,
        rate: taxable,
      },
    ],
    taxRate,
    dueDate: addDays(agency.invoiceDueDays),
    notes: `As per agreement ${agreement.number || ''} — ${agreement.title}.`,
    status: send ? 'sent' : 'draft',
    sentAt: send ? new Date() : undefined,
  });
  invoice.recalculate();
  invoice.roundOff = round2(milestone.amount - invoice.total);
  invoice.recalculate();
  invoice.number = await nextInvoiceNumber();
  invoice.addEvent('created', { actor: 'system', byName, note: `From ${agreement.number} · ${milestone.label}` });
  if (send) invoice.addEvent('sent', { actor: 'system', byName });
  await invoice.save();

  await Agreement.updateOne(
    { _id: agreement._id, 'paymentSchedule._id': milestone._id },
    { $set: { 'paymentSchedule.$.status': 'invoiced', 'paymentSchedule.$.invoiceId': invoice._id } }
  );
  if (send) notify.invoiceSent(invoice);
  return { invoice, created: true };
};

// Keep the agreement's milestone in sync with its invoice
const syncMilestone = async (invoice) => {
  if (!invoice.agreementId || !invoice.milestoneId) return;
  const status = invoice.status === 'paid' ? 'paid' : invoice.status === 'cancelled' ? 'pending' : 'invoiced';
  await Agreement.updateOne(
    { _id: invoice.agreementId, 'paymentSchedule._id': invoice.milestoneId },
    {
      $set: {
        'paymentSchedule.$.status': status,
        'paymentSchedule.$.paidAt': status === 'paid' ? invoice.paidAt || new Date() : null,
        'paymentSchedule.$.invoiceId': status === 'pending' ? null : invoice._id,
      },
    }
  );
};

/**
 * Add a payment to an invoice. Idempotent for Razorpay payments (same payment id is ignored),
 * so the browser callback and the webhook can both safely report the same payment.
 */
const recordPayment = async (invoice, payment, { actor = 'admin', byName = '' } = {}) => {
  const amount = round2(payment.amount);
  const entry = { ...payment, amount, recordedBy: byName };

  if (payment.razorpayPaymentId) {
    // Atomic insert-if-absent: the checkout callback and the webhook may arrive at the same moment
    const res = await Invoice.updateOne(
      { _id: invoice._id, 'payments.razorpayPaymentId': { $ne: payment.razorpayPaymentId } },
      { $push: { payments: entry } }
    );
    invoice = await Invoice.findById(invoice._id);
    if (!res.modifiedCount) return { invoice, duplicate: true };
  } else {
    invoice.payments.push(entry);
  }
  const wasPaid = invoice.status === 'paid';
  invoice.applyPayments();
  invoice.addEvent('payment', {
    actor,
    byName,
    note: `${formatMoney(amount)} via ${payment.method}${payment.reference ? ` (${payment.reference})` : ''}`,
  });
  if (!wasPaid && invoice.status === 'paid') invoice.addEvent('paid', { actor: 'system' });
  await invoice.save();
  await syncMilestone(invoice);
  notify.paymentReceived(invoice, amount, payment.method);
  return { invoice, duplicate: false };
};

const toClientView = (invoice) => {
  const o = invoice.toObject ? invoice.toObject() : { ...invoice };
  delete o.internalNotes;
  o.events = (o.events || []).filter((e) => ['sent', 'payment', 'paid', 'cancelled'].includes(e.type)).map(({ type, at }) => ({ type, at }));
  o.payments = (o.payments || []).map(({ amount, method, reference, paidAt, _id }) => ({ _id, amount, method, reference, paidAt }));
  return o;
};

// ---------- Notifications ----------
const formatMoney = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;

const notify = {
  invoiceSent: (inv) =>
    sendMail({
      to: inv.clientDetails?.email,
      subject: `Invoice ${inv.number} · ${formatMoney(inv.total)} due ${inv.dueDate ? new Date(inv.dueDate).toDateString() : ''}`,
      heading: 'New invoice',
      body: `<p>Hi ${escapeHtml(inv.clientDetails?.name)},</p>
        <p>Invoice <strong>${escapeHtml(inv.number)}</strong> for <strong>${escapeHtml(inv.title)}</strong> has been issued.</p>
        <p>Amount due: <strong>${formatMoney(inv.total - inv.amountPaid)}</strong>${
          inv.dueDate ? `<br/>Due date: <strong>${new Date(inv.dueDate).toDateString()}</strong>` : ''
        }</p>
        <p>${razorpay.isEnabled() ? 'You can pay securely online using UPI, cards, net banking or wallets.' : 'Payment details are available on the invoice.'}</p>`,
      ctaText: razorpay.isEnabled() ? 'Pay now' : 'View invoice',
      ctaUrl: portal(`/dashboard/invoices/view?id=${inv._id}`),
    }),
  paymentReceived: (inv, amount, method) =>
    Promise.all([
      sendMail({
        to: inv.clientDetails?.email,
        subject: `Payment received · ${formatMoney(amount)} · ${inv.number}`,
        heading: 'Thank you for your payment!',
        body: `<p>Hi ${escapeHtml(inv.clientDetails?.name)},</p>
          <p>We received <strong>${formatMoney(amount)}</strong> towards invoice <strong>${escapeHtml(inv.number)}</strong>.</p>
          <p>${inv.status === 'paid' ? 'This invoice is now <strong>fully paid</strong>.' : `Balance due: <strong>${formatMoney(inv.total - inv.amountPaid)}</strong>`}</p>`,
        ctaText: 'Download receipt',
        ctaUrl: portal(`/dashboard/invoices/view?id=${inv._id}`),
      }),
      sendMail({
        to: agency.notifyEmail,
        subject: `💰 ${formatMoney(amount)} received from ${inv.clientDetails?.name} (${inv.number})`,
        heading: 'Payment received',
        body: `<p><strong>${escapeHtml(inv.clientDetails?.name)}</strong> paid <strong>${formatMoney(amount)}</strong> via ${escapeHtml(
          method
        )} for ${escapeHtml(inv.number)}.</p><p>Status: <strong>${escapeHtml(inv.status.replace('_', ' '))}</strong></p>`,
        ctaText: 'Open invoice',
        ctaUrl: portal(`/admin/invoices/view?id=${inv._id}`),
      }),
    ]),
};

module.exports = {
  nextInvoiceNumber,
  createMilestoneInvoice,
  recordPayment,
  syncMilestone,
  toClientView,
  paymentInfo,
  invoiceAgencySnapshot,
  addDays,
  notify,
  financialYear,
};
