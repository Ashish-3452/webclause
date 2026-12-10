const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_attachments_test', JWT_SECRET: 'test-secret', DISABLE_RATE_LIMIT: 'true' });
const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Ticket = require(B + '/models/Ticket'); const TicketFile = require(B + '/models/TicketFile');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);
const PDF = Buffer.from('%PDF-1.4\n% test file\n%%EOF');
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body) => { const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
  const up = async (token, buf, name, type = 'image/png') => {
    const fd = new FormData(); if (buf) fd.append('file', new Blob([buf], { type }), name);
    const r = await fetch(base + '/tickets/files', { method: 'POST', headers: token ? { Authorization: 'Bearer ' + token } : {}, body: fd });
    return { status: r.status, data: await r.json().catch(() => null) };
  };
  const get = (token, id) => fetch(`${base}/tickets/files/${id}`, { headers: { Authorization: 'Bearer ' + token } });
  const admin = await User.create({ name: 'Asha Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const c1 = await User.create({ name: 'Ravi Kumar', email: 'r@t.com', password: 'secret1' });
  const c2 = await User.create({ name: 'Meera', email: 'm@t.com', password: 'secret1' });
  const tok = (u) => jwt.sign({ id: u._id, role: u.role }, 'test-secret'); const A = tok(admin), C1 = tok(c1), C2 = tok(c2);

  console.log('Uploading');
  check((await up(null, PNG, 'a.png')).status === 401, 'no login → 401');
  check((await up(C1, null)).status === 400, 'no file → 400');
  check((await up(C1, SVG, 'x.svg', 'image/svg+xml')).status === 415, 'SVG rejected (can carry scripts)');
  check((await up(C1, Buffer.from('<html>hi</html>'), 'fake.png', 'image/png')).status === 415, 'HTML renamed to .png rejected (checked by content, not name)');
  check((await up(C1, Buffer.concat([PNG, Buffer.alloc(4 * 1024 * 1024)]), 'big.png')).status === 413, 'over 4 MB → 413');
  let r = await up(C1, PNG, '../../evil<script>.png');
  check(r.status === 201 && r.data.file.mime === 'image/png', 'PNG screenshot uploaded');
  check(r.data.file.name === 'evilscript.png', `file name cleaned (${r.data.file.name})`);
  check(!('data' in r.data.file), 'upload response has no file bytes');
  const shot = r.data.file.fileId;
  r = await up(C1, PDF, 'invoice copy.pdf', 'application/octet-stream');
  check(r.status === 201 && r.data.file.mime === 'application/pdf' && r.data.file.name === 'invoice copy.pdf', 'PDF detected from content');
  const pdf1 = r.data.file.fileId;
  check((await get(C2, shot)).status === 404, "another client cannot open an unsent upload");
  check((await get(A, shot)).status === 404, 'admin cannot open an upload that was never sent');
  check((await get(C1, shot)).status === 200, 'uploader can preview their own upload');

  console.log('Sending with a message');
  check((await call('POST', '/tickets', C1, { subject: 'No files', message: '' })).status === 400, 'empty message without files still rejected');
  const other = (await up(C2, PNG, 'meera.png')).data.file.fileId;
  check((await call('POST', '/tickets', C1, { subject: 'Steal', message: 'hi there', attachments: [other] })).status === 400, "cannot attach another user's upload");
  check((await call('POST', '/tickets', C1, { subject: 'Bad', message: 'hi there', attachments: ['nope'] })).status === 400, 'invalid id rejected');
  check((await call('POST', '/tickets', C1, { subject: 'Bad', message: 'hi there', attachments: 'x' })).status === 400, 'non-array rejected');
  check((await call('POST', '/tickets', C1, { subject: 'Many', message: 'hi there', attachments: Array.from({ length: 6 }, () => new mongoose.Types.ObjectId().toString()) })).status === 400, 'more than 5 files rejected');
  r = await call('POST', '/tickets', C1, { subject: 'Header broken on mobile', message: '', attachments: [shot, shot, pdf1] });
  check(r.status === 201, 'ticket with only attachments (no text) accepted');
  const t = r.data.ticket;
  const m0 = t.messages[0];
  check(m0.attachments.length === 2 && m0.attachments[0].name === 'evilscript.png' && m0.attachments[1].mime === 'application/pdf', 'duplicates removed, order kept, metadata on the message');
  check((await TicketFile.countDocuments({ ticketId: t._id })) === 2, 'files linked to the ticket');
  check((await call('POST', '/tickets', C1, { subject: 'Again', message: 'reuse', attachments: [shot] })).status === 400, 'a sent file cannot be attached again');
  r = await call('GET', '/tickets/mine', C1);
  check(r.data.tickets[0].lastMessage.body === '📎 Attachment', 'list preview shows "📎 Attachment"');

  console.log('Who can download');
  let g = await get(A, shot);
  check(g.status === 200 && g.headers.get('content-type') === 'image/png' && g.headers.get('x-content-type-options') === 'nosniff', 'admin downloads, correct type + nosniff');
  check(Buffer.from(await g.arrayBuffer()).equals(PNG), 'bytes come back unchanged');
  g = await get(A, pdf1);
  check(/^attachment;/.test(g.headers.get('content-disposition')), 'PDF served as a download');
  check((await get(C2, shot)).status === 404, "another client cannot download it");
  check((await get(C1, 'bad')).status === 404, 'bad id → 404');

  console.log('Admin files');
  const note = (await up(A, PDF, 'internal.pdf', 'application/pdf')).data.file.fileId;
  r = await call('POST', `/tickets/${t._id}/reply`, A, { message: 'logs attached', internal: true, attachments: [note] });
  check(r.status === 200 && (await TicketFile.findById(note)).internal === true, 'internal note with file saved');
  check((await get(C1, note)).status === 404, 'client cannot download a file on an internal note');
  r = await call('GET', `/tickets/mine/${t._id}`, C1);
  check(!JSON.stringify(r.data).includes('internal.pdf'), 'internal file not listed to the client');
  const fix = (await up(A, PNG, 'fixed.png')).data.file.fileId;
  r = await call('POST', `/tickets/${t._id}/reply`, A, { message: '', attachments: [fix] });
  check(r.status === 200, 'admin reply with only a screenshot');
  check((await get(C1, fix)).status === 200, 'client downloads the admin screenshot');
  check((await get(C2, fix)).status === 404, 'other client still cannot');

  console.log('Client reply + cleanup');
  const more = (await up(C1, PNG, 'after.png')).data.file.fileId;
  r = await call('POST', `/tickets/mine/${t._id}/reply`, C1, { message: 'Still broken here', attachments: [more] });
  check(r.status === 200 && r.data.ticket.messages.at(-1).attachments.length === 1, 'client reply with file');
  await TicketFile.collection.updateOne({ _id: new mongoose.Types.ObjectId(other) }, { $set: { createdAt: new Date(Date.now() - 2 * 86400000) } });
  await up(C1, PNG, 'trigger.png');
  await new Promise(r => setTimeout(r, 200));
  check(!(await TicketFile.exists({ _id: other })), 'unsent uploads older than a day are removed');
  check(await TicketFile.exists({ _id: shot }), 'sent files are kept');

  server.close(); await mongoose.connection.db.dropDatabase(); await mongoose.disconnect();
  console.log(`\n${P} passed, ${F} failed`); process.exit(F ? 1 : 0);
})().catch(async (e) => { console.error(e); process.exit(1); });
