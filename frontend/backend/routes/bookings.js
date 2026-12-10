const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const razorpay = require('../utils/razorpay');
const agency = require('../config/agency');
const booking = require('../config/booking');
const { completeBooking } = require('../utils/bookingService');
const { rateLimit, asString, isEmail } = require('../utils/security');
const { isId } = require('../utils/agreementService');

const available = () => booking.switchedOn() && razorpay.isEnabled();
const unavailable = (res) =>
  res.status(503).json({ message: 'Online booking is not available right now. Please contact us on WhatsApp or through the contact form.' });

// What the browser may see about a booking
const publicView = (b) => ({
  id: b._id,
  status: b.status,
  plan: b.plan,
  amount: b.amount,
  name: b.name,
  email: b.email,
  newAccount: b.newAccount,
  invoiceId: b.invoiceId,
});

// GET /api/bookings/config
router.get('/config', (req, res) => {
  res.json({ enabled: available(), testMode: razorpay.isTestMode(), plans: booking.plans() });
});

const startLimiter = rateLimit({ name: 'booking', windowMs: 10 * 60 * 1000, max: 8, message: 'Too many attempts. Please wait a few minutes or WhatsApp us.' });

// POST /api/bookings: validate the details and create a Razorpay order for the advance
router.post('/', startLimiter, async (req, res) => {
  try {
    if (!available()) return unavailable(res);
    const b = req.body || {};
    const plan = booking.findPlan(asString(b.plan, 40));
    if (!plan) return res.status(400).json({ message: 'Please choose a plan' });

    const name = asString(b.name, 120);
    const email = asString(b.email, 254).toLowerCase();
    const phone = asString(b.phone, 20).replace(/[^\d+\-\s]/g, '');
    if (name.length < 2) return res.status(400).json({ message: 'Please enter your name' });
    if (!isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email address: your receipt and portal login are sent there' });
    if (phone.replace(/\D/g, '').length < 10) return res.status(400).json({ message: 'Please enter a valid phone number' });
    if (b.accept !== true) return res.status(400).json({ message: 'Please accept the Terms and the Refund Policy' });

    const existing = await User.findOne({ email }).select('role');
    if (existing && existing.role !== 'client') return res.status(409).json({ message: 'This email cannot be used for a booking. Please use a different email.' });

    const receipt = `BK-${Date.now().toString(36)}`;
    const order = await razorpay.createOrder({ amount: plan.advance, receipt, notes: { type: 'booking', plan: plan.name, email } });

    const doc = await Booking.create({
      plan: plan.name,
      amount: plan.advance,
      name,
      email,
      phone,
      company: asString(b.company, 120),
      city: asString(b.city, 80),
      details: asString(b.details, 3000),
      razorpayOrderId: order.id,
    });

    res.status(201).json({
      bookingId: doc._id,
      keyId: razorpay.keyId(),
      orderId: order.id,
      amount: order.amount, // paise
      currency: order.currency,
      name: agency.name,
      description: `Booking advance · ${plan.name} plan`,
      prefill: { name, email, contact: phone },
      notes: { bookingId: String(doc._id) },
    });
  } catch (err) {
    console.error('[bookings] start', err);
    res.status(502).json({ message: 'Could not start the payment. Please try again in a minute.' });
  }
});

// The Razorpay order id doubles as the booking's secret: only the person who paid knows it
const loadByOrder = async (req, res, orderId) => {
  if (!isId(req.params.id)) {
    res.status(404).json({ message: 'Booking not found' });
    return null;
  }
  const b = await Booking.findById(req.params.id);
  if (!b || !orderId || b.razorpayOrderId !== orderId) {
    res.status(404).json({ message: 'Booking not found' });
    return null;
  }
  return b;
};

const verifyLimiter = rateLimit({ name: 'booking-verify', windowMs: 10 * 60 * 1000, max: 40, message: 'Too many requests. Please wait a minute.' });

// POST /api/bookings/:id/verify: called by Checkout after a successful payment
router.post('/:id/verify', verifyLimiter, async (req, res) => {
  try {
    const orderId = asString(req.body.razorpay_order_id, 100);
    const paymentId = asString(req.body.razorpay_payment_id, 100);
    const signature = asString(req.body.razorpay_signature, 200);
    const b = await loadByOrder(req, res, orderId);
    if (!b) return;
    if (b.status === 'paid') return res.json(publicView(b));

    if (!razorpay.verifyPaymentSignature({ orderId, paymentId, signature }))
      return res.status(400).json({ message: 'Payment verification failed. If money was deducted, it will be confirmed automatically or refunded.' });

    // Never trust the browser for the amount: ask Razorpay what was actually paid
    const payment = await razorpay.fetchPayment(paymentId);
    if (payment.order_id !== orderId) return res.status(400).json({ message: 'Payment does not match this booking' });
    if (payment.status !== 'captured')
      return res.status(202).json({ ...publicView(b), pending: true, message: 'Payment received and is being confirmed by the bank. You will get an email as soon as it is confirmed.' });

    const done = await completeBooking(b._id, payment, booking.findPlan);
    if (done.status !== 'paid') return res.status(202).json({ ...publicView(done), pending: true, message: 'Payment received. Your booking is being confirmed.' });
    res.json(publicView(done));
  } catch (err) {
    console.error('[bookings] verify', err);
    res.status(502).json({ message: 'We could not confirm the payment right now. It will be confirmed automatically and you will get an email. Please do not pay again.' });
  }
});

// GET /api/bookings/:id?order=: lets the page poll a booking that is still being confirmed
router.get('/:id', verifyLimiter, async (req, res) => {
  try {
    const b = await loadByOrder(req, res, asString(req.query.order, 100));
    if (!b) return;
    res.json(publicView(b));
  } catch (err) {
    console.error('[bookings] status', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
