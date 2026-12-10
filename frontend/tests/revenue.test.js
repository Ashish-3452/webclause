const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_revenue_test', JWT_SECRET: 'test-secret' });
const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Invoice = require(B + '/models/Invoice');
const Agreement = require(B + '/models/Agreement'); const Lead = require(B + '/models/Lead');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const D = (y, m, d) => new Date(y, m - 1, d, 12);
const daysFromNow = (n) => new Date(Date.now() + n * 86400000);
(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const get = async (path, token) => { const r = await fetch(base + path, { headers: token ? { Authorization: 'Bearer ' + token } : {} }); const buf = Buffer.from(await r.arrayBuffer()); return { status: r.status, bom: buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf, text: buf.toString('utf8'), type: r.headers.get('content-type') || '' }; };
  const admin = await User.create({ name: 'Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const client = await User.create({ name: 'Ravi', email: 'c@t.com', password: 'secret1' });
  const A = jwt.sign({ id: admin._id, role: 'admin' }, 'test-secret'); const C = jwt.sign({ id: client._id, role: 'client' }, 'test-secret');
  const now = new Date(); const fy = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  const cid = client._id;
  const pay = (amount, method, paidAt, reference = '') => ({ _id: new mongoose.Types.ObjectId(), amount, method, paidAt, reference });
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 2, 9);
  await Invoice.collection.insertMany([
    { number: 'INV-1', clientId: cid, clientDetails: { name: 'Ravi', company: 'Ravi Stores' }, status: 'paid', total: 10000, amountPaid: 10000, taxAmount: 1525.42, issueDate: D(fy, 5, 10), paidAt: D(fy, 5, 15), payments: [pay(10000, 'upi', D(fy, 5, 15))] },
    { number: 'INV-2', clientId: cid, clientDetails: { name: 'Ravi', company: 'Ravi Stores', phone: '9876543210' }, status: 'partially_paid', total: 20000, amountPaid: 8000, taxAmount: 0, issueDate: daysFromNow(-40), dueDate: daysFromNow(-28), payments: [pay(5000, 'razorpay', daysFromNow(-35)), pay(3000, 'bank_transfer', thisMonth)] },
    { number: 'INV-3', clientId: cid, clientDetails: { name: 'Meera' }, status: 'sent', total: 5000, amountPaid: 0, taxAmount: 0, issueDate: daysFromNow(-1), dueDate: daysFromNow(6), payments: [] },
    { number: 'INV-4', clientId: cid, clientDetails: { name: 'Old Client' }, status: 'paid', total: 7000, amountPaid: 7000, taxAmount: 0, issueDate: D(fy - 1, 6, 1), paidAt: D(fy - 1, 6, 10), payments: [pay(7000, 'cash', D(fy - 1, 6, 10))] },
    { number: 'INV-5', clientId: cid, clientDetails: { name: 'Cancelled' }, status: 'cancelled', total: 9999, amountPaid: 0, taxAmount: 0, issueDate: D(fy, 7, 1), payments: [] },
    { clientId: cid, clientDetails: { name: 'Draft' }, status: 'draft', total: 50000, amountPaid: 0, taxAmount: 0, issueDate: D(fy, 7, 1), payments: [] },
    { number: 'INV-7', clientId: cid, clientDetails: { name: '=HYPERLINK("http://evil")' }, status: 'partially_paid', total: 4000, amountPaid: 1000, taxAmount: 0, issueDate: daysFromNow(-130), dueDate: daysFromNow(-110), payments: [pay(1000, 'other', daysFromNow(-105), '+cmd|calc')] },
  ]);
  await Agreement.collection.insertMany([
    { number: 'AGR-1', title: 'Website', status: 'signed', clientDetails: { name: 'Ravi' }, paymentSchedule: [{ label: 'Advance', amount: 15000, status: 'pending' }, { label: 'Final', amount: 5000, status: 'invoiced' }] },
    { number: 'AGR-2', title: 'Draft one', status: 'draft', clientDetails: { name: 'X' }, paymentSchedule: [{ label: 'A', amount: 99999, status: 'pending' }] },
  ]);
  await Lead.collection.insertMany([
    { name: 'Open', status: 'proposal', value: 25000, createdAt: daysFromNow(-3) },
    { name: 'Won', status: 'won', value: 10000, wonAt: daysFromNow(-20), createdAt: daysFromNow(-30) },
    { name: 'Lost', status: 'lost', value: 0, createdAt: daysFromNow(-25) },
  ]);

  console.log('Access');
  check((await get('/revenue')).status === 401, 'no token → 401');
  check((await get('/revenue', C)).status === 403, 'client → 403');
  check((await get('/revenue/payments.csv', C)).status === 403, 'client cannot export CSV');

  console.log('Current financial year');
  const r = await get('/revenue', A); const d = JSON.parse(r.text); const k = d.kpis;
  // INV-7 payment and INV-2 first payment fall in this FY unless today is in early April; keep expectations date-aware
  const inFY = (dt) => dt >= new Date(fy, 3, 1);
  const exp = 10000 + 3000 + (inFY(daysFromNow(-35)) ? 5000 : 0) + (inFY(daysFromNow(-105)) ? 1000 : 0);
  check(r.status === 200 && d.fy === fy, `fy = ${fy} (${d.fyLabel})`);
  check(k.collected === exp, `collected this FY = ${exp} (got ${k.collected})`);
  check(k.thisMonth === 3000, `collected this month = 3000 (got ${k.thisMonth})`);
  check(k.outstanding === 12000 + 5000 + 3000, `outstanding = 20000 (got ${k.outstanding})`);
  check(k.overdue === 15000 && k.overdueCount === 2, `overdue = 15000 over 2 invoices (got ${k.overdue}/${k.overdueCount})`);
  check(!d.months.some((m) => m.invoiced >= 9999 && m.invoiced < 10000), 'cancelled invoice not counted as invoiced');
  check(k.invoiced < 50000 + 39000, 'draft invoice not counted');
  check(k.gst === 1525.42, `GST on invoices = 1525.42 (got ${k.gst})`);
  check(d.months.length === 12 && d.months[0].label === 'Apr' && d.months[11].label === 'Mar', 'months run April → March');
  check(d.months.find((m) => m.key === `${fy}-05`).collected === 10000, 'May collected 10000');
  check(k.unbilled === 15000 && k.unbilledCount === 1, `signed-not-invoiced = 15000 (got ${k.unbilled}); drafts ignored`);
  check(k.pipelineValue === 25000 && k.openLeads === 1, 'pipeline = 25000 from 1 open lead');
  check(k.wonLeads === 1 && k.winRate === 50, `won 1, win rate 50% (got ${k.wonLeads}, ${k.winRate})`);
  check(k.avgDaysToPay === 5, `average days to pay = 5 (got ${k.avgDaysToPay})`);
  const age = Object.fromEntries(d.ageing.map((a) => [a.label, a.amount]));
  check(age['Not yet due'] === 5000 && age['1–30 days late'] === 12000 && age['90+ days late'] === 3000, `ageing buckets correct ${JSON.stringify(age)}`);
  check(d.upcoming.length === 1 && d.upcoming[0].number === 'INV-3', 'INV-3 listed as due in next 14 days');
  check(d.topOverdue[0].number === 'INV-2' && d.topOverdue[0].phone === '9876543210', 'largest overdue first, with phone for WhatsApp');
  check(d.byMethod.some((m) => m.method === 'upi' && m.amount === 10000), 'payment method breakdown includes UPI 10000');
  check(d.topClients[0].client === 'Ravi Stores', 'top client = Ravi Stores');
  check(d.recentPayments[0].amount === 3000, 'most recent payment first');
  check(d.years.some((y) => y.fy === fy - 1), 'previous FY offered in the year picker');

  console.log('Previous financial year');
  const p = JSON.parse((await get(`/revenue?fy=${fy - 1}`, A)).text);
  check(p.kpis.collected === 7000 && p.fy === fy - 1, `FY ${fy - 1} collected = 7000 (got ${p.kpis.collected})`);
  check(p.kpis.outstanding === 20000, 'outstanding is always as of today');
  const bad = JSON.parse((await get('/revenue?fy=abc', A)).text);
  check(bad.fy === fy, 'invalid fy falls back to current');

  console.log('CSV export');
  const csv = await get(`/revenue/payments.csv?fy=${fy}`, A);
  check(csv.status === 200 && csv.type.includes('text/csv'), 'CSV served as text/csv');
  check(csv.bom, 'starts with UTF-8 BOM (Excel shows ₹ and Hindi correctly)');
  check(csv.text.includes('"Date","Invoice","Client","Method","Reference","Amount (INR)"'), 'has header row');
  if (inFY(daysFromNow(-105))) {
    check(csv.text.includes(`"'=HYPERLINK(""http://evil"")"`), 'formula in client name is neutralised');
    check(csv.text.includes(`"'+cmd|calc"`), 'formula in reference is neutralised');
  }
  check(csv.text.trim().endsWith(`"Total","${exp.toFixed(2)}"`), 'total row matches collected');
  check(!csv.text.includes('INV-4'), 'previous-year payment not in this year export');

  await mongoose.connection.db.dropDatabase(); server.close(); await mongoose.disconnect();
  console.log(`\n${P} passed, ${F} failed`); process.exit(F ? 1 : 0);
})().catch(async (e) => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
