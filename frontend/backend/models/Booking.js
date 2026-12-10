const mongoose = require('mongoose');

/*
 * A plan booked from the Pricing page.
 *   pending ──payment captured──▶ processing ──records created──▶ paid
 * "processing" is a short claim so the checkout callback and the webhook never both create records.
 * Pending bookings whose payment never arrived are simply left behind (no invoice number is used).
 */
const STATUSES = ['pending', 'processing', 'paid'];

const bookingSchema = new mongoose.Schema(
  {
    plan: { type: String, required: true },
    amount: { type: Number, required: true, min: 1 }, // advance in ₹, GST-inclusive

    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, default: '', trim: true },
    city: { type: String, default: '', trim: true },
    details: { type: String, default: '' },

    status: { type: String, enum: STATUSES, default: 'pending', index: true },
    razorpayOrderId: { type: String, required: true, unique: true },
    razorpayPaymentId: { type: String, default: '' },
    paidAt: { type: Date, default: null },

    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', default: null },
    newAccount: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
module.exports.STATUSES = STATUSES;
