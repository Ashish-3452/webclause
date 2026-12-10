// End-to-end test of the agreement API against a throwaway DB
const B = require('path').join(__dirname, '..', 'backend');
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/webclause_agreement_test';
process.env.JWT_SECRET = 'test-secret';
const mongoose = require(B + '/node_modules/mongoose');
const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index');
const User = require(B + '/models/User');
const Project = require(B + '/models/Project');
const Agreement = require(B + '/models/Agreement');
const { templates } = require(B + '/config/agreementTemplates');

let pass = 0, failN = 0;
const check = (cond, msg) => { cond ? pass++ : failN++; console.log((cond ? '  ✓ ' : '  ✗ ') + msg); };
const SIG = 'data:image/png;base64,' + Buffer.from('x'.repeat(3000)).toString('base64');

(async () => {
  await mongoose.connection.asPromise().catch(() => {});
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body) => {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return { status: r.status, data: await r.json().catch(() => null) };
  };
  const admin = await User.create({ name: 'Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const client = await User.create({ name: 'Ravi Client', email: 'c@t.com', password: 'secret1', company: 'Ravi Stores' });
  const other = await User.create({ name: 'Other', email: 'o@t.com', password: 'secret1' });
  const project = await Project.create({ title: 'Ravi Website', clientId: client._id });
  const tok = (u) => jwt.sign({ id: u._id, role: u.role }, 'test-secret');
  const A = tok(admin), C = tok(client), O = tok(other);
  const t = templates.find(x => x.id === 'website');

  console.log('Admin: create & edit');
  let r = await call('POST', '/agreements', A, { ...t, clientId: String(client._id), projectId: String(project._id), discount: 2000, taxRate: 18 });
  check(r.status === 201, 'create draft (201)');
  const id = r.data._id;
  check(/^WC-AGR-\d{4}-0001$/.test(r.data.number), 'sequential number ' + r.data.number);
  check(r.data.total === 11800 && r.data.clientDetails.company === 'Ravi Stores', 'server totals (10000+18% GST = 11800) & client snapshot');
  r = await call('POST', '/agreements', C, { title: 'x', clientId: String(client._id) });
  check(r.status === 403, 'client cannot create (403)');
  r = await call('GET', '/client/agreements', C);
  check(Array.isArray(r.data) && r.data.length === 0, 'client cannot see drafts');
  r = await call('PUT', '/agreements/' + id, A, { paymentSchedule: [{ label: 'Adv', percent: 60, due: 'now' }] });
  r = await call('POST', `/agreements/${id}/send`, A);
  check(r.status === 400 && /100%/.test(r.data.message), 'send blocked when schedule ≠ 100%');
  await call('PUT', '/agreements/' + id, A, { paymentSchedule: t.paymentSchedule });

  console.log('Send → view → request changes → resend');
  r = await call('POST', `/agreements/${id}/send`, A);
  check(r.status === 200 && r.data.agreement.status === 'sent' && r.data.agreement.validUntil, 'sent with default validity');
  r = await call('PUT', '/agreements/' + id, A, { title: 'Changed' });
  check(r.status === 409, 'sent agreement is locked for editing');
  r = await call('GET', '/client/agreements/' + id, O);
  check(r.status === 404, 'other client cannot open it');
  r = await call('GET', '/client/agreements/' + id, C);
  check(r.data.status === 'viewed' && r.data.internalNotes === undefined, 'opening marks viewed; internal notes hidden');
  r = await call('POST', `/client/agreements/${id}/request-changes`, C, { message: 'Please add blog page' });
  check(r.data.status === 'changes_requested', 'client requested changes');
  r = await call('PUT', '/agreements/' + id, A, { deliverables: [...t.deliverables, 'Blog page'] });
  check(r.status === 200, 'admin can edit after change request');
  r = await call('POST', `/agreements/${id}/send`, A);
  check(r.data.agreement.status === 'sent' && !r.data.agreement.changeRequest, 're-sent; change request cleared');

  console.log('Sign → countersign → complete');
  r = await call('PUT', `/client/agreements/${id}/sign`, C, { name: 'Ravi', signature: SIG });
  check(r.status === 400, 'sign blocked without consent');
  r = await call('PUT', `/client/agreements/${id}/sign`, C, { name: 'Ravi', signature: 'nope', consent: true });
  check(r.status === 400, 'sign blocked with invalid signature');
  r = await call('PUT', `/client/agreements/${id}/sign`, C, { name: 'Ravi Kumar', signature: SIG, consent: true });
  check(r.status === 200 && r.data.status === 'signed' && r.data.documentHash.length === 64, 'client signed; SHA-256 stored');
  r = await call('GET', '/agreements/' + id, A);
  check(r.data.integrity === 'verified' && r.data.clientSignature.ip, 'integrity verified; IP recorded');
  r = await call('DELETE', '/agreements/' + id, A);
  check(r.status === 409, 'signed agreement cannot be deleted');
  r = await call('POST', `/agreements/${id}/countersign`, A, { name: 'Founder', signature: SIG });
  check(r.status === 200 && r.data.agreement.status === 'active', 'countersigned → active');
  check((await Project.findById(project._id)).status === 'in-progress', 'linked project moved to in-progress');

  console.log('Tamper detection');
  await Agreement.updateOne({ _id: id }, { $set: { total: 1 } });
  r = await call('GET', '/agreements/' + id, A);
  check(r.data.integrity === 'mismatch', 'DB tampering detected');
  await Agreement.updateOne({ _id: id }, { $set: { total: 11800 } });

  console.log('Amend, duplicate, complete');
  r = await call('POST', `/agreements/${id}/amend`, A);
  check(r.status === 201 && r.data.version === 2 && r.data.number.endsWith('-A1') && r.data.status === 'draft', 'amendment v2 ' + r.data.number);
  r = await call('POST', `/agreements/${id}/duplicate`, A);
  check(r.status === 201 && r.data.number.endsWith('-0002'), 'duplicate gets new number');
  const dupId = r.data._id;
  r = await call('POST', `/agreements/${id}/complete`, A);
  check(r.data.status === 'completed', 'marked completed');

  console.log('Decline, expiry, list');
  await call('PUT', '/agreements/' + dupId, A, {}); await call('POST', `/agreements/${dupId}/send`, A);
  r = await call('POST', `/client/agreements/${dupId}/decline`, C, { reason: 'Budget' });
  check(r.data.status === 'declined', 'client declined');
  r = await call('POST', `/agreements/${dupId}/recall`, A);
  r = await call('PUT', '/agreements/' + dupId, A, { validUntil: '2020-01-01' });
  r = await call('POST', `/agreements/${dupId}/send`, A);
  check(r.status === 400 && /past/.test(r.data.message), 'cannot send with past validity');
  await Agreement.updateOne({ _id: dupId }, { status: 'sent', validUntil: new Date('2020-01-01') });
  r = await call('PUT', `/client/agreements/${dupId}/sign`, C, { name: 'Ravi', signature: SIG, consent: true });
  check(r.status === 409 && /expired/.test(r.data.message), 'expired offer cannot be signed');
  r = await call('GET', '/agreements', A);
  check(r.data.stats.total === 3 && r.data.stats.contractedValue === 11800, 'list stats ' + JSON.stringify(r.data.stats));
  r = await call('GET', '/client/agreements', C);
  check(r.data.length === 2 && r.data.every(x => x.status !== 'draft'), 'client list excludes drafts (' + r.data.map(x => x.status) + ')');

  console.log(`\n${pass} passed, ${failN} failed`);
  await mongoose.connection.db.dropDatabase();
  server.close(); await mongoose.disconnect(); process.exit(failN ? 1 : 0);
})().catch(async (e) => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
