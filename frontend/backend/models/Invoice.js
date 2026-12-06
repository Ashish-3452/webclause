const mongoose = require('mongoose');

const { Schema } = mongoose;

/*
 * Invoice lifecycle
 *   draft ──send──▶ sent ──part payment──▶ partially_paid ──▶ paid
 *                    └────────────── full payment ───────────────┘
 *   cancelled (admin). "Overdue" is not stored: it is sent/partially_paid with dueDate in the past.
 */
const STATUSES = ['draft', 'sent', 'partially_paid', 'paid', 'cancelled'];
const OPEN_STATUSES = ['sent', 'partially_paid'];
const PAYMENT_METHODS = ['razorpay', 'upi', 'bank_transfer', 'cash', 'cheque', 'other'];

const lineItemSchema = new Schema(
  {
    description: { type: String, default: '', trim: true },
    quantity: { type: Number, default: 1, min: 0 },
    rate: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const paymentSchema = new Schema({
  amount: { type: Number, required: true, min: 0.01 },
  method: { type: String, enum: PAYMENT_METHODS, required: true },
  reference: { type: String, default: '' }, // UTR / cheque no. / Razorpay payment id
  razorpayOrderId: { type: String, default: '' },
  razorpayPaymentId: { type: String, default: '' },
  note: { type: String, default: '' },
  paidAt: { type: Date, default: Date.now },
  recordedBy: { type: String, default: '' }, // admin name, or 'Razorpay'
});

const eventSchema = new Schema(
  {
    type: { type: String, required: true },
    actor: { type: String, enum: ['admin', 'client', 'system'], default: 'system' },
    byName: String,
    note: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const invoiceSchema = new Schema(
  {
    number: { type: String, unique: true, sparse: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
    agreementId: { type: Schema.Types.ObjectId, ref: 'Agreement', default: null },
    milestoneId: { type: Schema.Types.ObjectId, default: null },

    clientDetails: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      company: { type: String, default: '' },
      address: { type: String, default: '' },
      gstin: { type: String, default: '' },
    },
    agencyDetails: { type: Schema.Types.Mixed, default: null },

    title: { type: String, default: '' }, // e.g. "Advance payment — Website project"
    lineItems: [lineItemSchema],
    discount: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0, max: 28 },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    roundOff: { type: Number, default: 0 }, // keeps milestone invoices equal to the agreed amount
    total: { type: Number, default: 0 },
    amountPaid: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },

    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, default: null },
    notes: { type: String, default: '' }, // shown on invoice
    internalNotes: { type: String, default: '' },

    status: { type: String, enum: STATUSES, default: 'draft' },
    sentAt: Date,
    paidAt: Date,
    cancelledAt: Date,

    razorpayOrderIds: [{ type: String }], // every checkout order created for this invoice
    payments: [paymentSchema],
    events: [eventSchema],
  },
  { timestamps: true }
);

invoiceSchema.index({ clientId: 1, createdAt: -1 });
invoiceSchema.index({ razorpayOrderIds: 1 });
invoiceSchema.index({ 'payments.razorpayPaymentId': 1 });

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

invoiceSchema.virtual('amountDue').get(function () {
  return Math.max(round2(this.total - this.amountPaid), 0);
});

invoiceSchema.virtual('isOverdue').get(function () {
  return OPEN_STATUSES.includes(this.status) && this.dueDate && new Date(this.dueDate).getTime() + 86400000 < Date.now();
});

invoiceSchema.set('toJSON', { virtuals: true });
invoiceSchema.set('toObject', { virtuals: true });

invoiceSchema.methods.recalculate = function () {
  const subtotal = (this.lineItems || []).reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.rate) || 0), 0);
  const discount = Math.min(Number(this.discount) || 0, subtotal);
  const taxAmount = ((subtotal - discount) * (Number(this.taxRate) || 0)) / 100;
  this.subtotal = round2(subtotal);
  this.discount = round2(discount);
  this.taxAmount = round2(taxAmount);
  this.total = round2(subtotal - discount + taxAmount + (Number(this.roundOff) || 0));
  this.amountPaid = round2((this.payments || []).reduce((s, p) => s + p.amount, 0));
};

// Updates amountPaid + status after a payment is added.
invoiceSchema.methods.applyPayments = function () {
  this.recalculate();
  if (this.status === 'cancelled' || this.status === 'draft') return;
  if (this.amountPaid >= this.total - 0.009) {
    this.status = 'paid';
    this.paidAt = this.paidAt || new Date();
  } else if (this.amountPaid > 0) {
    this.status = 'partially_paid';
  }
};

invoiceSchema.methods.addEvent = function (type, { actor = 'system', byName = '', note = '' } = {}) {
  this.events.push({ type, actor, byName, note, at: new Date() });
};

module.exports = mongoose.model('Invoice', invoiceSchema);
module.exports.STATUSES = STATUSES;
module.exports.OPEN_STATUSES = OPEN_STATUSES;
module.exports.PAYMENT_METHODS = PAYMENT_METHODS;
module.exports.round2 = round2;
