const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_security_test', JWT_SECRET: 'test-secret', DISABLE_RATE_LIMIT: 'true' });
const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  while (mongoose.connection.readyState !== 1) await wait(100);
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body) => { const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, headers: r.headers, data: await r.json().catch(() => null) }; };
  const admin = await User.create({ name: 'Admin', email: 'boss@t.com', password: 'Str0ngPass!', role: 'admin' });
  const client = await User.create({ name: 'Client', email: 'c@t.com', password: 'clientpass1' });
  const sign = (payload, secret = 'test-secret', opts = {}) => jwt.sign(payload, secret, opts);

  console.log('Tokens');
  check((await call('GET', '/tickets/summary', sign({ id: String(admin._id), role: 'admin' }))).status === 200, 'valid admin token works');
  check((await call('GET', '/tickets/summary', sign({ id: String(admin._id), role: 'admin' }, 'wrong-secret'))).status === 401, 'token signed with another secret → 401');
  check((await call('GET', '/tickets/summary', sign({ id: '000000000000000000000000', role: 'admin' }))).status === 401, 'token for a user that does not exist → 401');
  check((await call('GET', '/tickets/summary', sign({ id: String(client._id), role: 'admin' }))).status === 403, 'client token claiming role "admin" → role taken from database → 403');
  const none = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url') + '.' + Buffer.from(JSON.stringify({ id: String(admin._id), role: 'admin' })).toString('base64url') + '.';
  check((await call('GET', '/tickets/summary', none)).status === 401, 'unsigned "alg: none" token → 401');
  check((await call('GET', '/tickets/summary', sign({ id: String(admin._id), role: 'admin' }, 'test-secret', { expiresIn: -10 }))).status === 401, 'expired token → 401');
  check((await call('GET', '/tickets/summary', sign({ id: { $ne: null }, role: 'admin' }))).status === 401, 'object as user id → 401');

  console.log('Password change logs out old sessions');
  let r = await call('POST', '/auth/login', null, { email: 'c@t.com', password: 'clientpass1' });
  const old = r.data.token;
  check((await call('GET', '/auth/me', old)).status === 200, 'session works before reset');
  await wait(1100);
  const raw = 'e'.repeat(64); client.resetPasswordToken = User.hashToken(raw); client.resetPasswordExpires = Date.now() + 3600000; await client.save();
  check((await call('POST', '/auth/reset-password', null, { token: raw, password: 'short7c' })).status === 400, 'new password under 8 characters rejected');
  check((await call('POST', '/auth/reset-password', null, { token: raw, password: 'brandnew99' })).status === 200, 'password reset');
  check((await call('GET', '/auth/me', old)).status === 401, 'old session rejected after the password change');
  check((await call('POST', '/auth/reset-password', null, { token: raw, password: 'again12345' })).status === 400, 'reset link works only once');
  r = await call('POST', '/auth/login', null, { email: 'c@t.com', password: 'brandnew99' });
  check(r.status === 200 && (await call('GET', '/auth/me', r.data.token)).status === 200, 'new login works');
  await User.deleteOne({ _id: client._id });
  check((await call('GET', '/auth/me', r.data.token)).status === 401, 'deleted account: token stops working');
  check((await call('POST', '/auth/register', null, { name: 'New', email: 'n@t.com', password: 'seven77' })).status === 400, 'sign-up with a 7-character password rejected');

  console.log('Account lock (works even when the attacker changes IP)');
  process.env.DISABLE_RATE_LIMIT = 'false';
  const tries = [];
  for (let i = 0; i < 10; i++) {
    const res = await fetch(base + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.${i}.${i}` }, body: JSON.stringify({ email: 'boss@t.com', password: 'guess' + i }) });
    tries.push(res.status);
  }
  check(tries.every((s) => s === 400), '10 wrong passwords from 10 different IPs → each rejected');
  r = await call('POST', '/auth/login', null, { email: 'boss@t.com', password: 'Str0ngPass!' });
  check(r.status === 429, '11th attempt is locked, even with the right password');
  check((await call('POST', '/auth/login', null, { email: 'other@t.com', password: 'x' })).status === 400, 'other accounts are not affected');
  process.env.DISABLE_RATE_LIMIT = 'true';

  console.log('Headers');
  r = await call('GET', '/blog');
  check(!r.headers.get('x-powered-by'), 'API does not announce Express');
  check(r.headers.get('x-content-type-options') === 'nosniff' && r.headers.get('x-frame-options') === 'DENY' && /max-age=/.test(r.headers.get('strict-transport-security') || ''), 'API sends nosniff, DENY framing and HSTS');

  server.close(); await mongoose.connection.db.dropDatabase(); await mongoose.disconnect();
  console.log(`\n${P} passed, ${F} failed`); process.exit(F ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
