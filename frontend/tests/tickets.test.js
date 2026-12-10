const B = require('path').join(__dirname, '..', 'backend');
Object.assign(process.env, { MONGO_URI: 'mongodb://127.0.0.1:27017/webclause_tickets_test', JWT_SECRET: 'test-secret', DISABLE_RATE_LIMIT: 'true' });
const mongoose = require(B + '/node_modules/mongoose'); const jwt = require(B + '/node_modules/jsonwebtoken');
const app = require(B + '/index'); const User = require(B + '/models/User'); const Ticket = require(B + '/models/Ticket'); const Project = require(B + '/models/Project');
let P = 0, F = 0; const check = (c, m) => { c ? P++ : F++; console.log((c ? '  ✓ ' : '  ✗ ') + m); };
(async () => {
  while (mongoose.connection.readyState !== 1) await new Promise(r => setTimeout(r, 100));
  await mongoose.connection.db.dropDatabase();
  const server = app.listen(0); const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, token, body) => { const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); return { status: r.status, data: await r.json().catch(() => null) }; };
  const admin = await User.create({ name: 'Asha Admin', email: 'a@t.com', password: 'secret1', role: 'admin' });
  const c1 = await User.create({ name: 'Ravi Kumar', email: 'r@t.com', password: 'secret1', phone: '9876543210' });
  const c2 = await User.create({ name: 'Meera', email: 'm@t.com', password: 'secret1' });
  const tok = (u) => jwt.sign({ id: u._id, role: u.role }, 'test-secret'); const A = tok(admin), C1 = tok(c1), C2 = tok(c2);
  const p1 = await Project.create({ title: 'Ravi Website', clientId: c1._id }).catch(() => null);
  const p2 = await Project.create({ title: 'Meera Website', clientId: c2._id }).catch(() => null);

  console.log('Client creates a ticket');
  check((await call('POST', '/tickets', null, { subject: 'x', message: 'y' })).status === 401, 'no login → 401');
  check((await call('POST', '/tickets', A, { subject: 'Hello', message: 'Admin cannot use client route' })).status === 403, 'admin cannot use the client create route');
  check((await call('POST', '/tickets', C1, { subject: 'Hi', message: '' })).status === 400, 'empty message rejected');
  let r = await call('POST', '/tickets', C1, { subject: 'Contact form broken', message: 'The form on /contact does not send.\nPlease check.', category: 'bug', priority: 'urgent', projectId: p2 ? String(p2._id) : undefined, clientId: String(c2._id), status: 'resolved' });
  check(r.status === 201, 'ticket created');
  const t1 = r.data.ticket;
  check(/^WC-TKT-\d{4}-0001$/.test(t1.number), `numbered ${t1.number}`);
  check(t1.status === 'open' && t1.priority === 'urgent' && t1.category === 'bug', 'status open, priority + category kept; client cannot set status');
  const db1 = await Ticket.findById(t1._id);
  check(String(db1.clientId) === String(c1._id), 'clientId is the logged-in client, not from the request body');
  check(!db1.projectId, "another client's project is not attached");
  check(db1.unreadByAdmin === true, 'marked unread for admin');
  r = await call('POST', '/tickets', C1, { subject: 'Change banner', message: 'Please update the homepage banner', priority: 'superhigh', category: 'nonsense', projectId: p1 ? String(p1._id) : undefined });
  check(r.data.ticket.priority === 'normal' && r.data.ticket.category === 'general', 'invalid priority/category fall back to defaults');
  if (p1) check(String((await Ticket.findById(r.data.ticket._id)).projectId) === String(p1._id), 'own project attached');
  const t2 = r.data.ticket;

  console.log('Privacy between clients');
  check((await call('GET', `/tickets/mine/${t1._id}`, C2)).status === 404, "client 2 cannot open client 1's ticket");
  check((await call('POST', `/tickets/mine/${t1._id}/reply`, C2, { message: 'sneaky' })).status === 404, "client 2 cannot reply to client 1's ticket");
  check((await call('GET', '/tickets/mine', C2)).data.tickets.length === 0, 'client 2 sees an empty list');
  check((await call('GET', '/tickets', C1)).status === 403, 'client cannot list all tickets');
  check((await call('GET', `/tickets/${t1._id}`, C1)).status === 403, 'client cannot use the admin ticket route');
  check((await call('GET', '/tickets/mine/not-an-id', C1)).status === 404, 'bad id → 404');

  console.log('Admin works the ticket');
  r = await call('GET', '/tickets/summary', A);
  check(r.data.unread === 2 && r.data.active === 2 && r.data.urgent === 1, 'sidebar summary: 2 unread, 1 urgent');
  r = await call('GET', '/tickets', A);
  check(r.data.tickets.length === 2 && r.data.stats.needsReply === 2, 'admin list + needs-reply count');
  check(!('messages' in r.data.tickets[0]) && r.data.tickets[0].lastMessage, 'list sends previews, not full threads');
  r = await call('GET', `/tickets/${t1._id}`, A);
  check(r.data.client.phone === '9876543210' && r.data.history.length === 1, 'admin view includes client phone and other tickets');
  check((await Ticket.findById(t1._id)).unreadByAdmin === false, 'opening marks it read');
  await call('POST', `/tickets/${t1._id}/reply`, A, { message: 'Client seems upset, check SMTP logs first', internal: true });
  r = await call('POST', `/tickets/${t1._id}/reply`, A, { message: 'We are checking the email settings now.' });
  check(r.data.ticket.status === 'waiting_on_client', 'public reply → waiting on client');
  const db2 = await Ticket.findById(t1._id);
  check(db2.firstResponseAt && db2.unreadByClient === true, 'first response time recorded, unread for client');

  console.log('Client sees the reply, never the internal note');
  r = await call('GET', '/tickets/mine', C1);
  check(r.data.tickets.find((t) => t._id === t1._id).unread === true, 'client list shows a new reply');
  r = await call('GET', `/tickets/mine/${t1._id}`, C1);
  const bodies = r.data.ticket.messages.map((m) => m.body).join('|');
  check(!bodies.includes('SMTP logs'), 'internal note hidden from client');
  check(!JSON.stringify(r.data).includes('internal') && !JSON.stringify(r.data).includes('unreadByAdmin'), 'no internal fields leak in the client response');
  check(r.data.ticket.messages.some((m) => m.author === 'admin' && m.authorName === 'Asha Admin'), 'admin reply visible with name');
  check((await Ticket.findById(t1._id)).unreadByClient === false, 'client opening marks it read');
  r = await call('POST', `/tickets/mine/${t1._id}/reply`, C1, { message: 'Still not working' });
  check(r.data.ticket.status === 'open' && (await Ticket.findById(t1._id)).unreadByAdmin, 'client reply → open again, unread for admin');

  console.log('Resolve, reopen, close, rate');
  r = await call('POST', `/tickets/${t1._id}/reply`, A, { message: 'Fixed the SMTP password.', status: 'resolved' });
  check(r.data.ticket.status === 'resolved' && r.data.ticket.resolvedAt, 'reply + resolve');
  r = await call('POST', `/tickets/mine/${t1._id}/reply`, C1, { message: 'Broke again' });
  check(r.data.ticket.status === 'open' && r.data.ticket.messages.some((m) => m.body === 'Ticket reopened by the client'), 'client reply reopens a resolved ticket');
  await call('PUT', `/tickets/${t1._id}`, A, { status: 'resolved', priority: 'high', category: 'hosting_domain' });
  r = await call('POST', `/tickets/mine/${t1._id}/close`, C1, { rating: 5, feedback: 'Quick help' });
  check(r.data.ticket.status === 'closed' && r.data.ticket.rating === 5, 'client closes with 5★');
  r = await call('GET', '/tickets', A);
  check(r.data.stats.avgRating === 5 && r.data.stats.resolvedThisMonth === 1, 'rating in stats; a closed ticket still counts as resolved this month');
  r = await call('PUT', `/tickets/${t1._id}`, A, { status: 'bogus', priority: 'bogus' });
  check(r.data.ticket.status === 'closed' && r.data.ticket.priority === 'high', 'invalid status/priority ignored');

  console.log('Auto-close and reopen window');
  await call('PUT', `/tickets/${t2._id}`, A, { status: 'resolved' });
  await Ticket.updateOne({ _id: t2._id }, { resolvedAt: new Date(Date.now() - 8 * 86400000) });
  await call('GET', '/tickets/mine', C1);
  check((await Ticket.findById(t2._id)).status === 'closed', 'resolved ticket auto-closes after 7 days');
  await Ticket.updateOne({ _id: t2._id }, { closedAt: new Date(Date.now() - 31 * 86400000) });
  r = await call('GET', `/tickets/mine/${t2._id}`, C1);
  check(r.data.canReply === false, 'old closed ticket cannot be replied to');
  check((await call('POST', `/tickets/mine/${t2._id}/reply`, C1, { message: 'hello?' })).status === 400, 'reply to old closed ticket rejected');

  console.log('Admin logs a ticket for a client');
  check((await call('POST', '/tickets/admin', A, { clientId: String(admin._id), subject: 'x y z', message: 'hello there' })).status === 404, 'cannot log a ticket against an admin account');
  r = await call('POST', '/tickets/admin', A, { clientId: String(c2._id), subject: 'Phone call: new page', message: 'As discussed, we will add a gallery page.' });
  check(r.status === 201 && r.data.ticket.status === 'in_progress', 'created in progress');
  r = await call('GET', '/tickets/mine', C2);
  check(r.data.tickets.length === 1 && r.data.tickets[0].unread, 'client 2 sees it with a new-reply marker');

  console.log('Injection');
  r = await call('POST', '/tickets', C1, { subject: { $gt: '' }, message: 'test message' });
  check(r.status === 400, 'object as subject rejected');
  r = await call('POST', '/tickets', C1, { subject: '<img src=x onerror=alert(1)>', message: '<script>alert(1)</script>' });
  check(r.status === 201 && r.data.ticket.messages[0].body === '<script>alert(1)</script>', 'HTML stored as plain text (rendered as text, never as HTML)');

  await mongoose.connection.db.dropDatabase(); server.close(); await mongoose.disconnect();
  console.log(`\n${P} passed, ${F} failed`); process.exit(F ? 1 : 0);
})().catch(async (e) => { console.error(e); try { await mongoose.connection.db.dropDatabase(); } catch {} process.exit(1); });
