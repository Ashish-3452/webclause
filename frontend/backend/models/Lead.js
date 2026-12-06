const mongoose = require('mongoose');

// Sales pipeline. Order matters: it is the order of the board columns.
const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];
const OPEN_STATUSES = ['new', 'contacted', 'qualified', 'proposal'];
// Values used before the CRM upgrade, mapped on read
const LEGACY_STATUS = { converted: 'won', closed: 'lost' };

const SOURCES = [
  'contact-form', 'exit-popup', 'pricing', 'whatsapp', 'phone', 'instagram', 'facebook',
  'google', 'referral', 'direct', 'blog-cta', 'manual', 'other',
];
const ACTIVITY_TYPES = ['note', 'call', 'whatsapp', 'email', 'meeting', 'status', 'system'];

const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ACTIVITY_TYPES, default: 'note' },
    text: { type: String, default: '' },
    by: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: true }
);

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    email: { type: String, default: '', lowercase: true, trim: true, index: true }, // website leads always have one; manual leads may only have a phone
    phone: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    service: { type: String, default: '' }, // what they are interested in
    budget: { type: String, default: '' }, // as told by the lead, free text
    details: { type: String, default: '' }, // their original message
    source: { type: String, default: 'contact-form', enum: SOURCES },
    pageUrl: { type: String, default: '' },

    status: { type: String, default: 'new', enum: [...STATUSES, ...Object.keys(LEGACY_STATUS)], index: true },
    value: { type: Number, default: 0, min: 0 }, // expected deal value in ₹
    followUpAt: { type: Date, default: null, index: true },
    lastContactedAt: { type: Date, default: null },
    lostReason: { type: String, default: '' },
    wonAt: { type: Date, default: null },
    submissions: { type: Number, default: 1 }, // how many times the form was sent

    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    agreementId: { type: mongoose.Schema.Types.ObjectId, ref: 'Agreement', default: null },

    activity: { type: [activitySchema], default: [] },
  },
  { timestamps: true }
);

leadSchema.pre('validate', function () {
  if (!this.email && !this.phone) this.invalidate('email', 'Enter an email address or a phone number');
});

leadSchema.methods.log = function (type, text, by = '') {
  this.activity.push({ type, text, by, at: new Date() });
};

/** Status normalised for legacy records */
leadSchema.methods.stage = function () {
  return LEGACY_STATUS[this.status] || this.status;
};

module.exports = mongoose.model('Lead', leadSchema);
module.exports.STATUSES = STATUSES;
module.exports.OPEN_STATUSES = OPEN_STATUSES;
module.exports.LEGACY_STATUS = LEGACY_STATUS;
module.exports.SOURCES = SOURCES;
module.exports.ACTIVITY_TYPES = ACTIVITY_TYPES;
