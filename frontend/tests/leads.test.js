const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_leads_test', JWT_SECRET: 'test-secret', GOOGLE_CLIENT_ID: 'our-app.apps.googleusercontent.com' });
delete process.env.EMAIL_USER; delete process.env.EMAIL_PASS;

// ---- Fake Google token endpoints ----
const realFetch = global.fetch;
const tokens = {
  good_admin: { aud: 'our-app.apps.googleusercontent.com', email: 'a@t.com', email_verified: 'true' },
  good_new: { aud: 'our-app.apps.googleusercontent.com', email: 'new@gmail.com', email_verified: 'true' },
  other_app: { aud: 'evil-app.apps.googleusercontent.com', email: 'a@t.com', email_verified: 'true' },
  unverified: { aud: 'our-app.apps.googleusercontent.com', email: 'x@t.com', email_verified: 'false' },
};
global.fetch = async (url, opts = {}) => {
  const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (String(url).startsWith('https://oauth2.googleapis.com/tokeninfo')) {
    const t = new URL(url).searchParams.get('access_token');
    return tokens[t] ? json(tokens[t]) : json({ error: 'invalid_token' }, 400);
  }
  if (String(url).startsWith('https://www.googleapis.com/oauth2/v3/userinfo')) return json({ name: 'Google Person', picture: 'https://x/p.png' });
  return realFetch(url, opts);
};

const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Lead = require(B + '/models/Lead');
const { templates } = require(B + '/config/agreementTemplates');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const SIG = 'data:image/png;base64,' + Buffer.from('x'.repeat(3000)).toString('base64');

(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body) => { const r = await realFetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
  const admin = await User.create({ name: 'Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const client = await User.create({ name: 'Ravi', email: 'ravi@t.com', password: 'secret1' });
  const tok = u => jwt.sign({ id: u._id, role: u.role }, 'test-secret'); const A = tok(admin), C = tok(client);

  console.log('Security: leads API');
  let r = await call('GET', '/leads'); check(r.status === 401, 'list leads without login → 401');
  r = await call('GET', '/leads', C); check(r.status === 403, 'list leads as client → 403');
  r = await call('PUT', '/leads/000000000000000000000000', null, { status: 'won' }); check(r.status === 401, 'update lead without login → 401');

  console.log('Public lead form');
  r = await call('POST', '/leads', null, { name: 'Sunita <b>', email: 'Sunita@Shop.in', phone: '98765 43210', service: 'E-Commerce', budget: '₹25k', details: 'Need a store', source: 'contact-form' });
  check(r.status === 201 && !r.data.lead, 'lead saved; response does not leak the record');
  r = await call('POST', '/leads', null, { email: 'not-an-email' }); check(r.status === 400, 'invalid email rejected');
  r = await call('POST', '/leads', null, { email: 'bot@spam.com', company_website: 'http://spam' }); check(r.status === 201, 'honeypot: bot gets fake success');
  check(!(await Lead.findOne({ email: 'bot@spam.com' })), 'honeypot: bot lead not saved');
  r = await call('POST', '/leads', null, { email: 'sunita@shop.in', details: 'Any update?', source: 'exit-popup' });
  const sunita = await Lead.find({ email: 'sunita@shop.in' });
  check(sunita.length === 1 && sunita[0].submissions === 2, 'repeat enquiry merged into the same lead (submissions = 2)');
  check(sunita[0].service === 'E-Commerce' && sunita[0].details === 'Need a store', 'structured fields kept: service, original message');
  r = await call('POST', '/leads', null, { email: 'five@t.com' }); check(r.status === 201, '5th submission from same IP allowed');
  r = await call('POST', '/leads', null, { email: 'six@t.com' }); check(r.status === 429, '6th submission in 10 min → 429 rate limited');

  console.log('Security: NoSQL injection & password reset');
  client.resetPasswordToken = 'a'.repeat(64); client.resetPasswordExpires = Date.now() + 3600000; await client.save();
  r = await call('POST', '/auth/reset-password', null, { token: { $ne: null }, password: 'hacked1' }); check(r.status === 400, 'reset with {$ne:null} token → 400');
  check(await (await User.findById(client._id)).comparePassword('secret1'), 'victim password unchanged');
  r = await call('POST', '/auth/login', null, { email: { $gt: '' }, password: 'secret1' }); check(r.status === 400, 'login with operator email → 400');

  console.log('Security: Google sign-in');
  r = await call('POST', '/auth/google', null, { email: 'a@t.com', name: 'Hacker' }); check(r.status === 400 && !r.data.token, 'OLD ATTACK: posting admin email without token → no login');
  r = await call('POST', '/auth/google', null, { accessToken: 'forged' }); check(r.status === 401, 'invalid Google token → 401');
  r = await call('POST', '/auth/google', null, { accessToken: 'other_app' }); check(r.status === 401, 'token issued to another app → 401');
  r = await call('POST', '/auth/google', null, { accessToken: 'unverified' }); check(r.status === 401, 'unverified Google email → 401');
  r = await call('POST', '/auth/google', null, { accessToken: 'good_new' });
  check(r.status === 200 && r.data.user.role === 'client' && r.data.user.email === 'new@gmail.com', 'valid token → client account created');

  console.log('CRM: list, stats, legacy');
  await Lead.collection.insertOne({ email: 'old@t.com', status: 'converted', source: 'contact-form', createdAt: new Date() });
  r = await call('GET', '/leads', A);
  check(Array.isArray(r.data.leads) && r.data.stats, 'admin gets {leads, stats}');
  check(r.data.leads.find(l => l.email === 'old@t.com').status === 'won', 'legacy "converted" migrated to "won"');
  check(r.data.stats.followUpsDue >= 2, 'new website leads are due for follow-up today: ' + r.data.stats.followUpsDue);

  console.log('CRM: manual lead & activity');
  r = await call('POST', '/leads/manual', A, { name: 'Amit', source: 'instagram' }); check(r.status === 400, 'manual lead needs phone or email');
  r = await call('POST', '/leads/manual', A, { name: 'Amit', phone: '9123456789', source: 'whatsapp', value: 15000, note: 'Wants a cafe site' });
  check(r.status === 201 && r.data.value === 15000 && r.data.activity.length === 2, 'phone-only WhatsApp lead created with note');
  const amit = r.data._id;
  r = await call('POST', `/leads/${amit}/activity`, A, { type: 'call', text: 'Discussed menu page', followUpAt: '2030-01-05' });
  check(r.data.status === 'contacted' && r.data.lastContactedAt && r.data.followUpAt.startsWith('2030-01-05'), 'logging a call → contacted + follow-up set');
  const sys = r.data.activity.find(a => a.type === 'status');
  r = await call('DELETE', `/leads/${amit}/activity/${sys._id}`, A); check(r.status === 400, 'status history cannot be deleted');
  r = await call('PUT', `/leads/${amit}`, A, { status: 'lost', lostReason: 'Budget too low' });
  check(r.data.status === 'lost' && r.data.lostReason === 'Budget too low' && r.data.followUpAt === null, 'marked lost with reason, follow-up cleared');
  r = await call('PUT', `/leads/${amit}`, A, { status: 'bogus' }); check(r.status === 400, 'invalid status rejected');
  r = await call('POST', `/leads/${amit}/convert`, A); check(r.status === 400, 'convert needs an email');

  console.log('CRM: convert → agreement → won');
  const sId = sunita[0]._id;
  r = await call('PUT', `/leads/${sId}`, A, { value: 30000 });
  r = await call('POST', `/leads/${sId}/convert`, A);
  check(r.status === 200 && r.data.created && r.data.lead.status === 'proposal', 'client account created, lead → proposal');
  const newClient = await User.findOne({ email: 'sunita@shop.in' });
  check(newClient.role === 'client' && /^[a-f0-9]{64}$/.test(newClient.resetPasswordToken) && newClient.resetPasswordExpires > Date.now() + 6 * 86400000, 'client gets a 7-day set-password invite');
  r = await call('POST', `/leads/${sId}/convert`, A); check(r.status === 200 && !r.data.created, 'converting again links instead of duplicating');
  const adminLead = await Lead.create({ email: 'a@t.com', name: 'x' });
  r = await call('POST', `/leads/${adminLead._id}/convert`, A); check(r.status === 409, 'cannot convert a lead whose email is an admin');
  r = await call('POST', '/auth/reset-password', null, { token: newClient.resetPasswordToken, password: 'mypass123' });
  check(r.status === 400, 'stored hash cannot be used as the link');
  newClient.resetPasswordToken = User.hashToken('d'.repeat(64)); await newClient.save();
  r = await call('POST', '/auth/reset-password', null, { token: 'd'.repeat(64), password: 'mypass123' });
  check(r.status === 200, 'invited client sets password via invite link');

  const t = templates.find(x => x.id === 'website');
  r = await call('POST', '/agreements', A, { ...t, clientId: String(newClient._id) });
  const ag = r.data; await call('POST', `/agreements/${ag._id}/send`, A);
  r = await call('PUT', `/client/agreements/${ag._id}/sign`, tok(newClient), { name: 'Sunita', signature: SIG, consent: true });
  check(r.status === 200, 'client signs agreement');
  await new Promise(r => setTimeout(r, 300));
  r = await call('GET', `/leads/${sId}`, A);
  check(r.data.status === 'won' && r.data.value === ag.total && r.data.agreementId?._id === ag._id, `lead auto-marked WON with value ${ag.total} and linked agreement`);
  r = await call('GET', '/leads', A);
  check(r.data.stats.wonThisMonth.value === ag.total, 'won-this-month stat includes the deal');

  console.log('Security: brute-force');
  let last;
  for (let i = 0; i < 12; i++) last = await call('POST', '/auth/login', null, { email: 'ravi@t.com', password: 'wrong' + i });
  check(last.status === 429, 'login rate-limited after repeated failures');

  console.log(`\n${P} passed, ${F} failed`);
  await mongoose.connection.db.dropDatabase(); server.close(); await mongoose.disconnect(); process.exit(F ? 1 : 0);
})().catch(async e => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
