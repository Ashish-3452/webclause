const Booking = require('../models/Booking');
const Invoice = require('../models/Invoice');
const { round2 } = require('../models/Invoice');
const Lead = require('../models/Lead');
const agency = require('../config/agency');
const { sendMail, escapeHtml } = require('./mailer');
const { findOrCreateClient } = require('./clientAccounts');
const { nextInvoiceNumber, invoiceAgencySnapshot, recordPayment } = require('./invoiceService');

const portal = (path) => `${agency.portalUrl.replace(/\/$/, '')}${path}`;
const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
// GST applies only once the agency is registered; the advance amount stays the same either way
const taxRate = () => (agency.gstin ? 18 : 0);

/** A paid "Booking advance" invoice, so the payment shows in the client portal and in revenue. */
const createAdvanceInvoice = async (b, user, payment) => {
  let invoice = await Invoice.findOne({ razorpayOrderIds: b.razorpayOrderId });
  if (!invoice) {
    const rate = taxRate();
    invoice = new Invoice({
      clientId: user._id,
      clientDetails: { name: b.name, email: b.email, phone: b.phone, company: b.company, address: b.city },
      agencyDetails: invoiceAgencySnapshot(),
      title: `Booking advance — ${b.plan} plan`,
      lineItems: [{ description: `Booking advance for the ${b.plan} website plan (adjusted against the final project price)`, quantity: 1, rate: round2((b.amount * 100) / (100 + rate)) }],
      taxRate: rate,
      dueDate: new Date(),
      notes: 'Advance paid online while booking. It is deducted from your final project price, and refunded in full if you cancel before work starts.',
      status: 'sent',
      sentAt: new Date(),
      razorpayOrderIds: [b.razorpayOrderId],
    });
    invoice.recalculate();
    invoice.roundOff = round2(b.amount - invoice.total);
    invoice.recalculate();
    invoice.number = await nextInvoiceNumber();
    invoice.addEvent('created', { actor: 'client', byName: b.name, note: `Online booking · ${b.plan} plan` });
    invoice.addEvent('sent', { actor: 'system' });
    await invoice.save();
  }
  const { invoice: updated } = await recordPayment(
    invoice,
    {
      amount: payment.amount / 100,
      method: 'razorpay',
      reference: payment.id,
      razorpayOrderId: b.razorpayOrderId,
      razorpayPaymentId: payment.id,
      note: payment.method || '',
      paidAt: payment.created_at ? new Date(payment.created_at * 1000) : new Date(),
    },
    { actor: 'client', byName: 'Razorpay' }
  );
  return updated;
};

/** Add the booking to the CRM as a won deal (merging with their open enquiry if there is one). */
const upsertLead = async (b, plan, user, invoice) => {
  const since = new Date(Date.now() - 60 * 86400000);
  const digits = b.phone.replace(/\D/g, '').slice(-10);
  let lead = await Lead.findOne({
    status: { $in: Lead.OPEN_STATUSES },
    createdAt: { $gte: since },
    $or: [{ email: b.email }, ...(digits.length === 10 ? [{ phone: new RegExp(`${digits}$`) }] : [])],
  }).sort({ createdAt: -1 });
  const fresh = !lead;
  if (!lead) lead = new Lead({ email: b.email, source: 'pricing', pageUrl: '/book' });
  for (const k of ['name', 'phone', 'company', 'city']) if (b[k] && !lead[k]) lead[k] = b[k];
  if (!lead.email) lead.email = b.email;
  if (b.details && !lead.details) lead.details = b.details;
  lead.service = `${b.plan} plan`;
  lead.budget = `${money(plan?.from)} – ${money(plan?.to)}`;
  if (!(lead.value > 0)) lead.value = plan?.from || 0;
  lead.clientId = user._id;
  if (fresh) lead.log('system', 'Lead captured from online booking');
  lead.log('system', `Booked the ${b.plan} plan online and paid ${money(b.amount)} advance (${invoice.number})`, 'Website');
  if (lead.stage() !== 'won') {
    lead.log('status', `Moved from ${lead.stage()} to won`, 'Website');
    lead.status = 'won';
    lead.wonAt = new Date();
  }
  lead.followUpAt = null;
  await lead.save();
  return lead;
};

const notify = (b, { invoice, lead, created, token }) => {
  sendMail({
    to: agency.notifyEmail,
    subject: `🎉 New booking: ${b.plan} plan · ${money(b.amount)} paid · ${b.name}`,
    heading: 'A client booked a plan online',
    body: `<table style="font-size:14px">${[
      ['Plan', b.plan],
      ['Advance paid', `${money(b.amount)} (${invoice.number})`],
      ['Name', b.name],
      ['Email', b.email],
      ['Phone', b.phone],
      ['Business', b.company || '-'],
      ['City', b.city || '-'],
      ['Requirements', b.details || '-'],
    ]
      .map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;color:#9ca3af;vertical-align:top">${k}</td><td style="padding:8px 0;white-space:pre-line">${escapeHtml(v)}</td></tr>`)
      .join('')}</table><p style="margin-top:16px">Call them today to plan the project, then send the agreement. Remember to deduct the advance from the agreed price.</p>`,
    ctaText: 'Open in CRM',
    ctaUrl: portal(`/admin/leads/view?id=${lead._id}`),
  });
  sendMail({
    to: b.email,
    subject: `Booking confirmed: ${b.plan} plan · ${agency.name}`,
    heading: `Thank you, ${escapeHtml(b.name.split(' ')[0])}! Your booking is confirmed.`,
    body: `<p>We received your advance of <strong>${money(b.amount)}</strong> for the <strong>${escapeHtml(b.plan)}</strong> plan. It will be deducted from your final project price.</p>
      <p><strong>What happens next</strong><br/>1. We call you within one working day to understand your requirements.<br/>2. You get a written agreement with the final price and milestones.<br/>3. We start work once you approve it.</p>
      ${created ? '<p>We have also created your Client Portal account, where you can see invoices, sign the agreement and follow progress. Set your password using the button below (link valid for 7 days).</p>' : '<p>You can see the receipt and follow your project in your Client Portal.</p>'}
      <p style="color:#6b7280;font-size:13px">Changed your mind? The advance is refunded in full if you cancel before work starts.</p>`,
    ctaText: created ? 'Set my password' : 'Open Client Portal',
    ctaUrl: created ? portal(`/reset-password?token=${token}`) : portal(`/dashboard/invoices/view?id=${invoice._id}`),
  });
};

/**
 * Turn a captured Razorpay payment into a client account, a paid invoice and a won lead.
 * Safe to call any number of times (checkout callback + webhook): only one call does the work.
 * Returns the booking (status "paid" once done, "processing" while another call is finishing).
 */
const completeBooking = async (bookingId, payment, findPlan) => {
  const booking = await Booking.findOneAndUpdate(
    { _id: bookingId, status: 'pending' },
    { $set: { status: 'processing', razorpayPaymentId: payment.id } },
    { returnDocument: 'after' }
  );
  if (!booking) return Booking.findById(bookingId);

  try {
    const { user, created, token } = await findOrCreateClient(booking);
    const invoice = await createAdvanceInvoice(booking, user, payment);
    const lead = await upsertLead(booking, findPlan(booking.plan), user, invoice);
    booking.set({ status: 'paid', paidAt: invoice.paidAt || new Date(), clientId: user._id, invoiceId: invoice._id, leadId: lead._id, newAccount: created });
    await booking.save();
    notify(booking, { invoice, lead, created, token });
    return booking;
  } catch (err) {
    // Release the claim so the webhook (or a retry) can finish the job; every step above is idempotent
    await Booking.updateOne({ _id: booking._id, status: 'processing' }, { $set: { status: 'pending' } });
    throw err;
  }
};

module.exports = { completeBooking };
