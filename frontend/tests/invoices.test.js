const B = require('path').join(__dirname, '..', 'backend');
const crypto = require('crypto');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_invoice_test', JWT_SECRET: 'test-secret',
  RAZORPAY_KEY_ID: 'rzp_test_dummy', RAZORPAY_KEY_SECRET: 'sek', RAZORPAY_WEBHOOK_SECRET: 'whsek' });
// ---- Fake Razorpay API ----
const realFetch = global.fetch; const orders = {}; const payments = {}; let oc = 0;
global.fetch = async (url, opts = {}) => {
  if (!String(url).startsWith('https://api.razorpay.com')) return realFetch(url, opts);
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (url.endsWith('/orders')) { const b = JSON.parse(opts.body); const o = { id: 'order_' + (++oc), ...b }; orders[o.id] = o; return json(o); }
  const m = url.match(/payments\/(.+)$/); if (m) return payments[m[1]] ? json(payments[m[1]]) : json({ error: { description: 'nf' } }, 404);
  return json({}, 404);
};
const pay = (orderId, id, status = 'captured') => { payments[id] = { id, order_id: orderId, amount: orders[orderId].amount, status, method: 'upi' };
  return { razorpay_order_id: orderId, razorpay_payment_id: id, razorpay_signature: crypto.createHmac('sha256', 'sek').update(orderId + '|' + id).digest('hex') }; };

const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Agreement = require(B + '/models/Agreement');
require(B + '/utils/razorpay')._transport = async (method, url, headers, body) => { const r = await global.fetch(url, { method, headers, body }); return { status: r.status, headers: {}, text: await r.text() }; };
const { templates } = require(B + '/config/agreementTemplates');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const SIG = 'data:image/png;base64,' + Buffer.from('x'.repeat(3000)).toString('base64');
(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body, headers = {}) => { const r = await realFetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers }, body: typeof body === 'string' ? body : body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
  const admin = await User.create({ name: 'Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const client = await User.create({ name: 'Ravi', email: 'c@t.com', password: 'secret1', phone: '9999999999' });
  const other = await User.create({ name: 'Other', email: 'o@t.com', password: 'secret1' });
  const tok = u => jwt.sign({ id: u._id, role: u.role }, 'test-secret'); const A = tok(admin), C = tok(client), O = tok(other);
  const t = templates.find(x => x.id === 'ecommerce');

  console.log('Agreement sign → advance invoice auto-created');
  let r = await call('POST', '/agreements', A, { ...t, clientId: String(client._id), taxRate: 18 });
  const agId = r.data._id; const total = r.data.total; await call('POST', `/agreements/${agId}/send`, A);
  r = await call('PUT', `/client/agreements/${agId}/sign`, C, { name: 'Ravi', signature: SIG, consent: true });
  check(r.data.advanceInvoiceId, 'advance invoice id returned to client');
  const invId = r.data.advanceInvoiceId;
  check(r.data.paymentSchedule[0].status === 'invoiced', 'milestone 1 marked invoiced');
  r = await call('GET', '/invoices/' + invId, A);
  const advance = Math.round(total * 0.4 * 100) / 100;
  check(r.data.total === advance && r.data.status === 'sent', `invoice total = 40% of ${total} = ${r.data.total} (GST split ${r.data.subtotal}+${r.data.taxAmount}+roundoff ${r.data.roundOff})`);
  check(/^WC-INV-\d{4}-\d{2}-0001$/.test(r.data.number), 'FY invoice number ' + r.data.number);
  r = await call('GET', `/agreements/${agId}`, A);
  check(r.data.integrity === 'verified', 'agreement integrity still verified after milestone update');

  console.log('Client online payment (Razorpay)');
  r = await call('GET', '/client/invoices/' + invId, O); check(r.status === 404, 'other client cannot see invoice');
  r = await call('POST', `/client/invoices/${invId}/pay`, C);
  check(r.status === 200 && r.data.amount === Math.round(advance * 100) && r.data.keyId === 'rzp_test_dummy', 'order created for amount due in paise: ' + r.data.amount);
  const orderId = r.data.orderId;
  let v = pay(orderId, 'pay_1'); v.razorpay_signature = 'bad';
  r = await call('POST', `/client/invoices/${invId}/verify`, C, v); check(r.status === 400, 'forged signature rejected');
  v = pay(orderId, 'pay_auth', 'authorized');
  r = await call('POST', `/client/invoices/${invId}/verify`, C, v); check(r.status === 202 && r.data.pending, 'authorized-but-not-captured shown as pending');
  v = pay(orderId, 'pay_1');
  r = await call('POST', `/client/invoices/${invId}/verify`, C, v);
  check(r.status === 200 && r.data.status === 'paid' && r.data.amountDue === 0, 'verified payment → invoice paid');
  r = await call('POST', `/client/invoices/${invId}/verify`, C, v);
  check(r.data.payments.length === 1, 'same payment verified twice is recorded once');

  console.log('Webhook');
  const evt = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_1 } } });
  r = await call('POST', '/payments/razorpay/webhook', null, evt, { 'x-razorpay-signature': 'nope' }); check(r.status === 400, 'webhook with bad signature rejected');
  const hs = crypto.createHmac('sha256', 'whsek').update(evt).digest('hex');
  r = await call('POST', '/payments/razorpay/webhook', null, evt, { 'x-razorpay-signature': hs }); check(r.status === 200, 'valid webhook accepted');
  r = await call('GET', '/invoices/' + invId, A); check(r.data.payments.length === 1, 'webhook for already-recorded payment is idempotent');
  r = await call('GET', `/agreements/${agId}`, A); check(r.data.paymentSchedule[0].status === 'paid', 'agreement milestone 1 → paid');

  console.log('Admin: milestone invoice, manual payments');
  const m2 = r.data.paymentSchedule[1]._id;
  r = await call('POST', `/invoices/from-agreement/${agId}/${m2}`, A, { send: true }); const inv2 = r.data._id;
  check(r.status === 201, 'milestone 2 invoice raised');
  r = await call('POST', `/invoices/from-agreement/${agId}/${m2}`, A, {}); check(r.status === 200 && r.data._id === inv2, 'raising again returns same invoice (no duplicates)');
  // webhook-only flow (client closed browser)
  r = await call('POST', `/client/invoices/${inv2}/pay`, C); const o2 = r.data.orderId; pay(o2, 'pay_2');
  const evt2 = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_2 } } });
  await call('POST', '/payments/razorpay/webhook', null, evt2, { 'x-razorpay-signature': crypto.createHmac('sha256', 'whsek').update(evt2).digest('hex') });
  r = await call('GET', '/invoices/' + inv2, A); check(r.data.status === 'paid', 'webhook alone marks invoice paid');
  const m3 = (await Agreement.findById(agId)).paymentSchedule[2]._id;
  r = await call('POST', `/invoices/from-agreement/${agId}/${m3}`, A, {}); const inv4 = r.data._id;
  r = await call('POST', `/client/invoices/${inv4}/pay`, C); const o4 = r.data.orderId; const v4 = pay(o4, 'pay_4');
  const evt4 = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payments.pay_4 } } });
  const h4 = crypto.createHmac('sha256', 'whsek').update(evt4).digest('hex');
  await Promise.all([1,2,3].map(() => call('POST', `/client/invoices/${inv4}/verify`, C, v4)).concat([1,2,3].map(() => call('POST', '/payments/razorpay/webhook', null, evt4, { 'x-razorpay-signature': h4 }))));
  r = await call('GET', '/invoices/' + inv4, A); check(r.data.payments.length === 1 && r.data.status === 'paid', '6 simultaneous confirmations → recorded exactly once');
  r = await call('PUT', '/invoices/' + inv2, A, { title: 'x' }); check(r.status === 409, 'paid invoice locked');

  r = await call('POST', '/invoices', A, { clientId: String(client._id), title: 'Hosting renewal', lineItems: [{ description: 'Hosting 1 yr', quantity: 1, rate: 3000 }], taxRate: 18 });
  const inv3 = r.data._id; check(r.status === 201 && r.data.total === 3540 && r.data.status === 'draft', 'manual invoice ₹3000 + GST = ₹3540 (draft)');
  r = await call('GET', '/client/invoices', C); check(!r.data.invoices.some(i => i._id === inv3), 'client cannot see draft invoice');
  r = await call('POST', `/invoices/${inv3}/payments`, A, { amount: 100, method: 'upi' }); check(r.status === 409, 'cannot record payment on draft');
  await call('POST', `/invoices/${inv3}/send`, A);
  r = await call('POST', `/invoices/${inv3}/payments`, A, { amount: 5000, method: 'upi' }); check(r.status === 400, 'overpayment rejected');
  r = await call('POST', `/invoices/${inv3}/payments`, A, { amount: 2000, method: 'upi', reference: 'UTR123' });
  check(r.data.status === 'partially_paid' && r.data.amountDue === 1540, 'partial UPI payment → balance 1540');
  const pid = r.data.payments[0]._id;
  r = await call('POST', `/invoices/${inv3}/cancel`, A); check(r.status === 409, 'cannot cancel invoice with payments');
  r = await call('DELETE', `/invoices/${inv3}/payments/${pid}`, A); check(r.data.status === 'sent' && r.data.amountPaid === 0, 'wrong payment removed → back to sent');
  r = await call('DELETE', `/invoices/${invId}/payments/${(await call('GET', '/invoices/' + invId, A)).data.payments[0]._id}`, A); check(r.status === 409, 'Razorpay payment cannot be deleted');
  await call('POST', `/invoices/${inv3}/payments`, A, { amount: 3540, method: 'bank_transfer' });
  r = await call('GET', '/invoices', A);
  const paidTotal = Math.round((total + 3540) * 100) / 100;
  check(r.data.stats.collectedTotal === paidTotal && r.data.stats.outstanding === 0, `stats: collected ₹${r.data.stats.collectedTotal}, outstanding ${r.data.stats.outstanding}`);
  r = await call('DELETE', '/invoices/' + inv3, A); check(r.status === 409, 'issued invoice cannot be deleted (GST record)');

  process.env.RAZORPAY_KEY_ID = '';
  r = await call('POST', `/client/invoices/${inv3}/pay`, C); check(r.status === 503, 'without keys: online pay disabled gracefully (503)');

  console.log(`\n${P} passed, ${F} failed`);
  await mongoose.connection.db.dropDatabase(); server.close(); await mongoose.disconnect(); process.exit(F ? 1 : 0);
})().catch(async e => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
