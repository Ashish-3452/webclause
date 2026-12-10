const B = require('path').join(__dirname, '..', 'backend');
const crypto = require('crypto');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_booking_test', JWT_SECRET: 'test-secret', DISABLE_RATE_LIMIT: 'true',
  RAZORPAY_KEY_ID: 'rzp_test_dummy', RAZORPAY_KEY_SECRET: 'sek', RAZORPAY_WEBHOOK_SECRET: 'whsek', BOOKING_ADVANCE_PREMIUM: '2999' });
const realFetch = global.fetch; const orders = {}; const payments = {}; let oc = 0;
global.fetch = async (url, opts = {}) => {
  if (!String(url).startsWith('https://api.razorpay.com')) return realFetch(url, opts);
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (url.endsWith('/orders')) { const b = JSON.parse(opts.body); const o = { id: 'order_' + (++oc), ...b }; orders[o.id] = o; return json(o); }
  const m = url.match(/payments\/(.+)$/); if (m) return payments[m[1]] ? json(payments[m[1]]) : json({ error: { description: 'nf' } }, 404);
  return json({}, 404);
};
const pay = (orderId, id, status = 'captured', amount) => { payments[id] = { id, order_id: orderId, amount: amount ?? orders[orderId].amount, status, method: 'upi', created_at: Math.floor(Date.now() / 1000) };
  return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: crypto.createHmac('sha256', 'sek').update(orderId + '|' + id).digest('hex') }; };

const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Lead = require(B + '/models/Lead');
require(B + '/utils/razorpay')._transport = async (method, url, headers, body) => { const r = await global.fetch(url, { method, headers, body }); return { status: r.status, headers: {}, text: await r.text() }; };
const Invoice = require(B + '/models/Invoice'); const Booking = require(B + '/models/Booking');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body, headers = {}) => { const r = await realFetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers }, body: typeof body === 'string' ? body : body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
  const admin = await User.create({ name: 'Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const A = jwt.sign({ id: admin._id, role: 'admin' }, 'test-secret');
  const good = { plan: 'Growth', name: 'Sita Devi', email: 'Sita@Shop.in', phone: '+91 98765 43210', company: 'Sita Sarees', city: 'Ranchi', details: 'Saree shop website', accept: true };

  console.log('Config');
  let r = await call('GET', '/bookings/config');
  check(r.data.enabled === true && r.data.testMode === true, 'enabled + test mode');
  check(r.data.plans.find(p => p.name === 'Growth').advance === 999 && r.data.plans.find(p => p.name === 'Premium').advance === 2999, 'default ₹999, per-plan override ₹2999');

  console.log('Validation');
  for (const [body, why] of [[{ ...good, plan: 'Gold' }, 'unknown plan'], [{ ...good, email: 'x' }, 'bad email'], [{ ...good, phone: '123' }, 'short phone'],
    [{ ...good, name: '' }, 'no name'], [{ ...good, accept: false }, 'terms not accepted'], [{ ...good, accept: 'true' }, 'accept must be boolean true'], [{ ...good, plan: { $ne: 1 } }, 'operator injection in plan']]) {
    r = await call('POST', '/bookings', null, body); check(r.status === 400, `${why} → 400`);
  }
  r = await call('POST', '/bookings', null, { ...good, email: 'a@t.com' }); check(r.status === 409, 'admin email cannot book');
  check(await Booking.countDocuments() === 0 && oc === 0, 'no order / booking created for invalid input');

  console.log('Start booking');
  r = await call('POST', '/bookings', null, { ...good, amount: 1 });
  check(r.status === 201 && r.data.amount === 99900 && r.data.orderId === 'order_1', 'order for ₹999 in paise (client amount ignored)');
  const bid = r.data.bookingId, oid = r.data.orderId;
  check(r.data.prefill.email === 'sita@shop.in' && r.data.keyId === 'rzp_test_dummy', 'prefill + key returned, email lowercased');
  check(await Invoice.countDocuments() === 0 && await User.countDocuments() === 1, 'nothing created before payment (no invoice number used)');

  console.log('Status lookup needs order id');
  r = await call('GET', `/bookings/${bid}`); check(r.status === 404, 'without order → 404');
  r = await call('GET', `/bookings/${bid}?order=order_999`); check(r.status === 404, 'wrong order → 404');
  r = await call('GET', `/bookings/${bid}?order=${oid}`); check(r.status === 200 && r.data.status === 'pending' && !r.data.phone, 'right order → pending, no phone leaked');
  r = await call('GET', `/bookings/not-an-id?order=${oid}`); check(r.status === 404, 'invalid id → 404');

  console.log('Verify');
  let v = pay(oid, 'pay_1'); r = await call('POST', `/bookings/${bid}/verify`, null, { ...v, razorpay_signature: 'bad' }); check(r.status === 400, 'bad signature rejected');
  r = await call('POST', `/bookings/${bid}/verify`, null, { ...v, razorpay_order_id: 'order_x' }); check(r.status === 404, 'other order id rejected');
  const v2 = pay(oid, 'pay_auth', 'authorized'); r = await call('POST', `/bookings/${bid}/verify`, null, v2); check(r.status === 202 && r.data.pending, 'authorized (not captured) → 202 pending');
  check((await Booking.findById(bid)).status === 'pending', 'still pending');
  r = await call('POST', `/bookings/${bid}/verify`, null, v);
  check(r.status === 200 && r.data.status === 'paid' && r.data.newAccount === true && r.data.invoiceId, 'captured → paid, new account');
  const bk = await Booking.findById(bid);
  const user = await User.findById(bk.clientId);
  check(user && user.role === 'client' && user.email === 'sita@shop.in' && user.phone === '+91 98765 43210' && user.company === 'Sita Sarees' && user.resetPasswordToken, 'client account created with invite token');
  const inv = await Invoice.findById(bk.invoiceId);
  check(inv.status === 'paid' && inv.total === 999 && inv.amountPaid === 999 && String(inv.clientId) === String(user._id), 'invoice paid ₹999 for the client');
  check(/^WC-INV-\d{4}-\d{2}-0001$/.test(inv.number) && /Booking advance — Growth/.test(inv.title), 'numbered invoice ' + inv.number + ' · ' + inv.title);
  check(inv.payments.length === 1 && inv.payments[0].razorpayPaymentId === 'pay_1', 'one razorpay payment recorded');
  const lead = await Lead.findById(bk.leadId);
  check(lead.status === 'won' && lead.source === 'pricing' && lead.value === 8000 && String(lead.clientId) === String(user._id) && lead.wonAt, 'won lead, value ₹8,000, linked to client');
  r = await call('POST', `/bookings/${bid}/verify`, null, v); check(r.status === 200 && r.data.status === 'paid', 'repeat verify is harmless');
  r = await call('POST', '/payments/razorpay/webhook', null, JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_1 } } }), { 'x-razorpay-signature': crypto.createHmac('sha256', 'whsek').update(JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_1 } } })).digest('hex') });
  check(r.status === 200, 'webhook after verify ok');
  check(await Invoice.countDocuments() === 1 && (await Invoice.findById(inv._id)).payments.length === 1 && await Lead.countDocuments() === 1 && await User.countDocuments() === 2, 'still exactly one invoice / payment / lead / user');

  console.log('Client portal + revenue');
  const C = jwt.sign({ id: user._id, role: 'client' }, 'test-secret');
  r = await call('GET', '/client/invoices', C); check(r.data.invoices.length === 1 && r.data.invoices[0].status === 'paid', 'client sees paid invoice');
  r = await call('GET', '/revenue', A); check(r.status === 200 && r.data.kpis.collected === 999, 'revenue collected = ₹' + r.data.kpis?.collected);

  console.log('Webhook only (browser closed), existing client, merges open lead');
  await call('POST', '/leads', null, { name: 'Sita', phone: '9876543210', details: 'enquiry first', source: 'contact-form' }); // phone-only lead
  const existingLead = await Lead.findOne({ email: '', phone: '9876543210' });
  r = await call('POST', '/bookings', null, { ...good, plan: 'Premium', phone: '98765-43210' });
  const bid2 = r.data.bookingId, oid2 = r.data.orderId; check(r.data.amount === 299900, 'Premium order ₹2,999');
  pay(oid2, 'pay_2');
  const evt = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_2 } } });
  const hs = crypto.createHmac('sha256', 'whsek').update(evt).digest('hex');
  r = await call('POST', '/payments/razorpay/webhook', null, evt, { 'x-razorpay-signature': hs }); check(r.status === 200, 'webhook accepted');
  const bk2 = await Booking.findById(bid2);
  check(bk2.status === 'paid' && bk2.newAccount === false && String(bk2.clientId) === String(user._id), 'paid via webhook, linked to the existing account');
  const l2 = await Lead.findById(bk2.leadId);
  check(String(l2._id) === String(existingLead._id) && l2.status === 'won' && l2.email === 'sita@shop.in' && l2.value === 25000, 'merged into the open phone-only lead, now won with email');
  r = await call('GET', `/bookings/${bid2}?order=${oid2}`); check(r.data.status === 'paid', 'polling shows paid');

  console.log('Race: verify ×3 + webhook ×3 at once');
  r = await call('POST', '/bookings', null, { ...good, plan: 'Starter', email: 'new@race.in' });
  const bid3 = r.data.bookingId, oid3 = r.data.orderId; const v3 = pay(oid3, 'pay_3');
  const evt3 = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_3 } } }); const h3 = crypto.createHmac('sha256', 'whsek').update(evt3).digest('hex');
  await Promise.all([1, 2, 3].map(() => call('POST', `/bookings/${bid3}/verify`, null, v3)).concat([1, 2, 3].map(() => call('POST', '/payments/razorpay/webhook', null, evt3, { 'x-razorpay-signature': h3 }))));
  const u3 = await User.find({ email: 'new@race.in' }); const inv3 = await Invoice.find({ razorpayOrderIds: oid3 });
  check(u3.length === 1 && inv3.length === 1 && inv3[0].payments.length === 1 && inv3[0].status === 'paid', 'exactly one user, one invoice, one payment');
  check((await Booking.findById(bid3)).status === 'paid', 'booking paid');
  r = await call('POST', '/payments/razorpay/webhook', null, evt3, { 'x-razorpay-signature': h3 }); check(r.status === 200, 'webhook retry after completion → 200');
  await Booking.updateOne({ _id: bid3 }, { status: 'processing' });
  r = await call('POST', '/payments/razorpay/webhook', null, evt3, { 'x-razorpay-signature': h3 }); check(r.status === 409, 'webhook while another request is processing → 409 so Razorpay retries');
  await Booking.updateOne({ _id: bid3 }, { status: 'paid' });

  console.log('Amount mismatch / tampering');
  r = await call('POST', '/bookings', null, { ...good, email: 'cheap@t.in' });
  const bid4 = r.data.bookingId, oid4 = r.data.orderId; const v4 = pay(oid4, 'pay_4'); payments.pay_4.order_id = 'order_other';
  r = await call('POST', `/bookings/${bid4}/verify`, null, { ...v4, razorpay_order_id: oid4, razorpay_signature: crypto.createHmac('sha256', 'sek').update(oid4 + '|pay_4').digest('hex') });
  check(r.status === 400, 'payment belonging to a different order rejected');

  console.log('Disabled');
  process.env.BOOKING_ENABLED = 'false';
  r = await call('POST', '/bookings', null, good); check(r.status === 503, 'BOOKING_ENABLED=false → 503');
  r = await call('GET', '/bookings/config'); check(r.data.enabled === false, 'config says disabled');
  delete process.env.BOOKING_ENABLED; process.env.RAZORPAY_KEY_ID = '';
  r = await call('POST', '/bookings', null, good); check(r.status === 503, 'no Razorpay keys → 503');

  console.log(`\n${P} passed, ${F} failed`);
  await mongoose.connection.db.dropDatabase(); server.close(); await mongoose.disconnect(); process.exit(F ? 1 : 0);
})().catch(async e => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
