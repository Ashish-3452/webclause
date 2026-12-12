const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_cms_test', JWT_SECRET: 'test-secret', DISABLE_RATE_LIMIT: 'true' });
const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const SiteImage = require(B + '/models/SiteImage');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const JPG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(64, 2)]);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
const PDF = Buffer.from('%PDF-1.4\n%%EOF');

(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const origin = `http://127.0.0.1:${server.address().port}`; const base = origin + '/api';
  const up = async (token, buf, name, type = 'image/png') => {
    const fd = new FormData(); if (buf) fd.append('file', new Blob([buf], { type }), name);
    const r = await fetch(base + '/cms/images', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: fd });
    return { status: r.status, data: await r.json().catch(() => null) };
  };
  const put = (token, section, data) => fetch(`${base}/cms/${section}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ data }) });
  const admin = await User.create({ name: 'Asha Admin', email: 'a@t.com', password: 'secret123', role: 'admin' });
  const client = await User.create({ name: 'Ravi Kumar', email: 'r@t.com', password: 'secret123' });
  const tok = (u) => jwt.sign({ id: u._id, role: u.role }, 'test-secret'); const A = tok(admin), C = tok(client);

  console.log('Uploading');
  check((await up(null, PNG, 'a.png')).status === 401, 'no login → 401');
  check((await up(C, PNG, 'a.png')).status === 403, 'a client cannot upload site images');
  check((await up(A, null)).status === 400, 'no file → 400');
  check((await up(A, SVG, 'x.svg', 'image/svg+xml')).status === 415, 'SVG rejected (can carry scripts)');
  check((await up(A, PDF, 'x.pdf', 'application/pdf')).status === 415, 'PDF rejected (images only)');
  check((await up(A, Buffer.from('<html>hi</html>'), 'fake.png')).status === 415, 'HTML renamed to .png rejected');
  check((await up(A, Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]), 'big.png')).status === 413, 'over 5 MB → 413');
  let r = await up(A, PNG, '../shop<script>.png');
  check(r.status === 201 && /^\/api\/cms\/images\/[a-f0-9]{24}$/.test(r.data.url), `PNG uploaded, URL returned (${r.data?.url})`);
  const shotUrl = r.data.url;
  r = await up(A, JPG, 'clinic.jpg', 'application/octet-stream');
  check(r.status === 201, 'JPG detected from content');
  const oldUrl = r.data.url;

  console.log('Serving');
  let g = await fetch(origin + shotUrl);
  check(g.status === 200 && g.headers.get('content-type') === 'image/png', 'anyone can view it (public site), correct type');
  check(g.headers.get('x-content-type-options') === 'nosniff' && /default-src 'none'/.test(g.headers.get('content-security-policy')), 'nosniff + locked-down CSP');
  check(/immutable/.test(g.headers.get('cache-control')), 'cached long by browsers');
  check(/filename="shopscript\.png"/.test(g.headers.get('content-disposition')), 'file name cleaned');
  check(Buffer.from(await g.arrayBuffer()).equals(PNG), 'bytes come back unchanged');
  check((await fetch(base + '/cms/images/nope')).status === 404, 'bad id → 404');
  check((await fetch(base + '/cms/images/' + new mongoose.Types.ObjectId())).status === 404, 'unknown id → 404');

  console.log('Cleanup');
  check((await put(A, 'portfolio', { projects: [{ title: 'Shop', image: shotUrl }] })).status === 200, 'portfolio saved with the uploaded screenshot');
  check((await fetch(`${base}/cms/portfolio`).then(x => x.json())).data.projects[0].image === shotUrl, 'public portfolio returns the image URL');
  await SiteImage.collection.updateMany({}, { $set: { createdAt: new Date(Date.now() - 2 * 86400000) } });
  await up(A, PNG, 'trigger.png');
  await new Promise(r => setTimeout(r, 300));
  check((await fetch(origin + shotUrl)).status === 200, 'image used on the site is kept');
  check((await fetch(origin + oldUrl)).status === 404, 'old image no content uses is removed');
  check((await SiteImage.countDocuments()) === 2, 'fresh upload kept for a day even if not saved yet');

  server.close(); await mongoose.connection.db.dropDatabase(); await mongoose.disconnect();
  console.log(`\n${P} passed, ${F} failed`); process.exit(F ? 1 : 0);
})().catch(async (e) => { console.error(e); process.exit(1); });
