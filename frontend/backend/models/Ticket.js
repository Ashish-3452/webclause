const mongoose = require('mongoose');

const { Schema } = mongoose;

/*
 * Support ticket lifecycle
 *   open ──admin replies──▶ waiting_on_client ──client replies──▶ open
 *     └──▶ in_progress (admin is working on it)
 *   resolved (admin) ── client replies → open again · auto-closes after 7 days
 *   closed (client or admin) ── client can still reopen by replying within 30 days
 */
const STATUSES = ['open', 'in_progress', 'waiting_on_client', 'resolved', 'closed'];
const ACTIVE_STATUSES = ['open', 'in_progress', 'waiting_on_client'];
const CATEGORIES = ['bug', 'change_request', 'content_update', 'billing', 'hosting_domain', 'general'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];

const messageSchema = new Schema({
  author: { type: String, enum: ['client', 'admin', 'system'], required: true },
  authorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  authorName: { type: String, default: '' },
  body: { type: String, default: '', maxlength: 5000 },
  attachments: [{ _id: false, fileId: { type: Schema.Types.ObjectId, ref: 'TicketFile' }, name: String, mime: String, size: Number }],
  internal: { type: Boolean, default: false }, // admin-only note, never shown to the client
  at: { type: Date, default: Date.now },
});

const ticketSchema = new Schema(
  {
    number: { type: String, unique: true, sparse: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientName: { type: String, default: '' },
    clientEmail: { type: String, default: '' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', default: null },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    category: { type: String, enum: CATEGORIES, default: 'general' },
    priority: { type: String, enum: PRIORITIES, default: 'normal' },
    status: { type: String, enum: STATUSES, default: 'open', index: true },
    messages: [messageSchema],
    unreadByAdmin: { type: Boolean, default: true },
    unreadByClient: { type: Boolean, default: false },
    lastActivityAt: { type: Date, default: Date.now },
    firstResponseAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    rating: { type: Number, min: 1, max: 5, default: null },
    feedback: { type: String, default: '', maxlength: 1000 },
  },
  { timestamps: true }
);

ticketSchema.index({ status: 1, lastActivityAt: -1 });

ticketSchema.methods.addMessage = function ({ author, authorId = null, authorName = '', body, internal = false, attachments = [] }) {
  this.messages.push({ author, authorId, authorName, body, internal, attachments, at: new Date() });
  this.lastActivityAt = new Date();
};

// What the client may see: no internal notes, no admin-only fields
ticketSchema.methods.toClientView = function () {
  const t = this.toObject();
  return {
    _id: t._id,
    number: t.number,
    subject: t.subject,
    category: t.category,
    priority: t.priority,
    status: t.status,
    projectId: t.projectId,
    unread: t.unreadByClient,
    rating: t.rating,
    createdAt: t.createdAt,
    lastActivityAt: t.lastActivityAt,
    resolvedAt: t.resolvedAt,
    closedAt: t.closedAt,
    messages: (t.messages || [])
      .filter((m) => !m.internal)
      .map((m) => ({ _id: m._id, author: m.author, authorName: m.author === 'admin' ? m.authorName || 'WebClause Support' : m.authorName, body: m.body, attachments: m.attachments || [], at: m.at })),
  };
};

module.exports = mongoose.model('Ticket', ticketSchema);
module.exports.STATUSES = STATUSES;
module.exports.ACTIVE_STATUSES = ACTIVE_STATUSES;
module.exports.CATEGORIES = CATEGORIES;
module.exports.PRIORITIES = PRIORITIES;
