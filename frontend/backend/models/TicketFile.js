const mongoose = require('mongoose');

const { Schema } = mongoose;

/*
 * A file (screenshot or PDF) attached to a support ticket message.
 * Stored in MongoDB so uploads survive redeploys (the host's disk is not persistent).
 * Uploaded first with ticketId = null, then claimed when the message is sent;
 * unclaimed uploads are removed after a day.
 */
const ticketFileSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ticketId: { type: Schema.Types.ObjectId, ref: 'Ticket', default: null, index: true },
    internal: { type: Boolean, default: false }, // attached to an admin-only note
    name: { type: String, required: true, maxlength: 120 },
    mime: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TicketFile', ticketFileSchema);
