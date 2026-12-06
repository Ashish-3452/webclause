const mongoose = require('mongoose');
const crypto = require('crypto');

const { Schema } = mongoose;

/*
 * Agreement lifecycle
 *
 *  draft ──send──▶ sent ──client opens──▶ viewed ──client signs──▶ signed ──agency countersigns──▶ active ──▶ completed
 *    ▲               │                      │
 *    └──recall───────┴──── changes_requested (client asks for edits; admin edits and re-sends)
 *
 *  Side exits: declined (client), expired (validUntil passed), cancelled (admin)
 *  Signed agreements are locked. Changes after signing are made with an amendment (new version).
 */
const STATUSES = [
  'draft',
  'sent',
  'viewed',
  'changes_requested',
  'signed',
  'active',
  'completed',
  'declined',
  'expired',
  'cancelled',
];

const EDITABLE_STATUSES = ['draft', 'changes_requested'];
const AWAITING_CLIENT = ['sent', 'viewed'];
const LOCKED_STATUSES = ['signed', 'active', 'completed'];

const lineItemSchema = new Schema(
  {
    description: { type: String, default: '', trim: true },
    quantity: { type: Number, default: 1, min: 0 },
    rate: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const milestoneSchema = new Schema({
  label: { type: String, default: '', trim: true },
  percent: { type: Number, default: 0, min: 0, max: 100 },
  amount: { type: Number, default: 0 },
  due: { type: String, default: '', trim: true },
  // Ready for Razorpay: each milestone can later be invoiced and paid online
  status: { type: String, enum: ['pending', 'invoiced', 'paid'], default: 'pending' },
  paidAt: { type: Date, default: null },
  invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', default: null },
});

const clauseSchema = new Schema(
  {
    heading: { type: String, default: '', trim: true },
    body: { type: String, default: '' },
  },
  { _id: false }
);

const signatureSchema = new Schema(
  {
    name: String,
    designation: String,
    image: String, // PNG data URL of drawn signature
    ip: String,
    userAgent: String,
    signedAt: Date,
  },
  { _id: false }
);

const eventSchema = new Schema(
  {
    type: { type: String, required: true },
    actor: { type: String, enum: ['admin', 'client', 'system'], default: 'system' },
    byName: String,
    note: String,
    ip: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const agreementSchema = new Schema(
  {
    number: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
    template: { type: String, default: '' },

    // Versioning (amendments)
    version: { type: Number, default: 1 },
    parentId: { type: Schema.Types.ObjectId, ref: 'Agreement', default: null },

    // Party snapshots (frozen when sent, so later profile edits don't change a signed contract)
    clientDetails: {
      name: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      company: { type: String, default: '' },
      address: { type: String, default: '' },
      gstin: { type: String, default: '' },
    },
    agencyDetails: { type: Schema.Types.Mixed, default: null },

    // Scope
    scopeOfWork: { type: String, default: '' }, // project overview
    deliverables: [{ type: String, trim: true }],
    exclusions: [{ type: String, trim: true }],

    // Timeline & support
    timeline: { start: Date, end: Date },
    revisionRounds: { type: Number, default: 2, min: 0 },
    supportMonths: { type: Number, default: 1, min: 0 },

    // Commercials (all amounts in INR)
    currency: { type: String, default: 'INR' },
    lineItems: [lineItemSchema],
    discount: { type: Number, default: 0, min: 0 },
    taxRate: { type: Number, default: 0, min: 0, max: 28 },
    subtotal: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paymentSchedule: [milestoneSchema],
    paymentTerms: { type: String, default: '' }, // extra payment notes (bank details, etc.)

    // Legal
    terms: [clauseSchema],

    // Internal only — never sent to the client
    internalNotes: { type: String, default: '' },

    // Lifecycle
    status: { type: String, enum: STATUSES, default: 'draft' },
    validUntil: { type: Date, default: null },
    sentAt: Date,
    viewedAt: Date,
    signedAt: { type: Date, default: null },
    countersignedAt: Date,
    completedAt: Date,
    declinedAt: Date,
    cancelledAt: Date,
    changeRequest: { type: String, default: '' },
    declineReason: { type: String, default: '' },
    cancelReason: { type: String, default: '' },

    clientSignature: { type: signatureSchema, default: null },
    agencySignature: { type: signatureSchema, default: null },
    documentHash: { type: String, default: '' },

    events: [eventSchema],
  },
  { timestamps: true }
);

agreementSchema.index({ clientId: 1, createdAt: -1 });
agreementSchema.index({ status: 1 });

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Server is the single source of truth for money: totals are always recomputed.
agreementSchema.methods.recalculate = function () {
  const subtotal = (this.lineItems || []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    0
  );
  const discount = Math.min(Number(this.discount) || 0, subtotal);
  const taxable = subtotal - discount;
  const taxAmount = (taxable * (Number(this.taxRate) || 0)) / 100;
  this.subtotal = round2(subtotal);
  this.discount = round2(discount);
  this.taxAmount = round2(taxAmount);
  this.total = round2(taxable + taxAmount);

  // Milestone amounts follow their percentage; last milestone absorbs rounding difference
  const schedule = this.paymentSchedule || [];
  let allocated = 0;
  schedule.forEach((m, i) => {
    if (i === schedule.length - 1 && schedule.reduce((s, x) => s + (Number(x.percent) || 0), 0) === 100) {
      m.amount = round2(this.total - allocated);
    } else {
      m.amount = round2((this.total * (Number(m.percent) || 0)) / 100);
      allocated += m.amount;
    }
  });
};

// Everything the client agrees to. Used to create a tamper-evident hash at signing.
agreementSchema.methods.contentSnapshot = function () {
  const d = (v) => (v ? new Date(v).toISOString().slice(0, 10) : null);
  return {
    number: this.number,
    version: this.version,
    title: this.title,
    agency: this.agencyDetails || null,
    client: {
      name: this.clientDetails?.name || '',
      email: this.clientDetails?.email || '',
      phone: this.clientDetails?.phone || '',
      company: this.clientDetails?.company || '',
      address: this.clientDetails?.address || '',
      gstin: this.clientDetails?.gstin || '',
    },
    scopeOfWork: this.scopeOfWork,
    deliverables: [...(this.deliverables || [])],
    exclusions: [...(this.exclusions || [])],
    timeline: { start: d(this.timeline?.start), end: d(this.timeline?.end) },
    revisionRounds: this.revisionRounds,
    supportMonths: this.supportMonths,
    currency: this.currency,
    lineItems: (this.lineItems || []).map((i) => ({ d: i.description, q: i.quantity, r: i.rate })),
    discount: this.discount,
    taxRate: this.taxRate,
    total: this.total,
    paymentSchedule: (this.paymentSchedule || []).map((m) => ({ l: m.label, p: m.percent, a: m.amount, due: m.due })),
    paymentTerms: this.paymentTerms,
    terms: (this.terms || []).map((t) => ({ h: t.heading, b: t.body })),
  };
};

agreementSchema.methods.computeHash = function () {
  return crypto.createHash('sha256').update(JSON.stringify(this.contentSnapshot())).digest('hex');
};

agreementSchema.methods.addEvent = function (type, { actor = 'system', byName = '', note = '', ip = '' } = {}) {
  this.events.push({ type, actor, byName, note, ip, at: new Date() });
};

// An offer stays valid for the whole "valid until" day.
const ONE_DAY = 24 * 60 * 60 * 1000;
const isPastValidity = (validUntil) => Boolean(validUntil) && new Date(validUntil).getTime() + ONE_DAY < Date.now();

agreementSchema.methods.isExpired = function () {
  return AWAITING_CLIENT.includes(this.status) && isPastValidity(this.validUntil);
};

// Mark every overdue offer as expired (called before listing / reading).
agreementSchema.statics.expireOverdue = function (filter = {}) {
  return this.updateMany(
    { ...filter, status: { $in: AWAITING_CLIENT }, validUntil: { $ne: null, $lt: new Date(Date.now() - ONE_DAY) } },
    { $set: { status: 'expired' }, $push: { events: { type: 'expired', actor: 'system', at: new Date() } } }
  );
};

module.exports = mongoose.model('Agreement', agreementSchema);
module.exports.STATUSES = STATUSES;
module.exports.EDITABLE_STATUSES = EDITABLE_STATUSES;
module.exports.AWAITING_CLIENT = AWAITING_CLIENT;
module.exports.LOCKED_STATUSES = LOCKED_STATUSES;
module.exports.isPastValidity = isPastValidity;
