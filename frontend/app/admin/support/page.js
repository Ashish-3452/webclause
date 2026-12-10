'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { btn, input, card, Field, Modal, Spinner, Toast } from '../../../components/agreements/ui';
import { TicketStatusBadge } from '../../../components/support/Ticket';
import { CATEGORY_LABELS, PRIORITY, ACTIVE, timeAgo } from '../../../lib/tickets';
import { apiError } from '../../../lib/agreements';

const FILTERS = [
  { key: 'active', label: 'Active', match: (t) => ACTIVE.includes(t.status) },
  { key: 'needs', label: 'Needs reply', match: (t) => t.status === 'open' },
  { key: 'waiting', label: 'Waiting on client', match: (t) => t.status === 'waiting_on_client' },
  { key: 'resolved', label: 'Resolved', match: (t) => t.status === 'resolved' },
  { key: 'closed', label: 'Closed', match: (t) => t.status === 'closed' },
  { key: 'all', label: 'All', match: () => true },
];
const PRIORITY_ORDER = { urgent: 0, high: 1, normal: 2, low: 3 };

export default function AdminSupport() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ clientId: '', subject: '', category: 'general', priority: 'normal', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/tickets').then((r) => setData(r.data)).catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load tickets') }));
  }, []);

  const openNew = () => {
    setShowNew(true);
    if (!clients.length) api.get('/clients').then((r) => setClients((Array.isArray(r.data) ? r.data : r.data?.clients || []).filter((c) => c.role !== 'admin'))).catch(() => {});
  };

  const createTicket = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api.post('/tickets/admin', form);
      window.location.href = `/admin/support/view?id=${r.data.ticket._id}`;
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not create the ticket') });
      setSaving(false);
    }
  };

  const list = useMemo(() => {
    if (!data) return [];
    const f = FILTERS.find((x) => x.key === filter);
    const q = search.trim().toLowerCase();
    return data.tickets
      .filter((t) => f.match(t))
      .filter((t) => !q || [t.number, t.subject, t.clientName, t.clientEmail].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => (filter === 'active' || filter === 'needs' ? PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] : 0) || new Date(b.lastActivityAt) - new Date(a.lastActivityAt));
  }, [data, filter, search]);

  if (!data) return <div className="flex justify-center py-24"><Spinner /><Toast toast={toast} onClose={() => setToast(null)} /></div>;
  const s = data.stats;
  const tiles = [
    { label: 'Needs reply', value: s.needsReply, sub: s.urgent ? `⚠ ${s.urgent} urgent` : 'No urgent tickets', bad: s.urgent > 0 },
    { label: 'Active', value: s.active, sub: 'open, in progress or waiting' },
    { label: 'Resolved this month', value: s.resolvedThisMonth, sub: '' },
    { label: 'First reply time', value: s.avgFirstResponseHours === null ? '—' : s.avgFirstResponseHours < 1 ? '< 1 h' : `${s.avgFirstResponseHours} h`, sub: 'average, last 90 days' },
    { label: 'Client rating', value: s.avgRating === null ? '—' : `${s.avgRating} ★`, sub: `${s.ratedCount} rating(s)` },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Support</h1>
          <p className="text-gray-400 text-sm mt-1">Requests from clients. Replies are emailed to them and shown in their dashboard.</p>
        </div>
        <button onClick={openNew} className={btn.secondary}>+ Log a request for a client</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {tiles.map((t) => (
          <div key={t.label} className={`${card} p-5`}>
            <p className="text-xs font-medium text-gray-400">{t.label}</p>
            <p className="mt-2 text-2xl font-bold tabular-nums">{t.value}</p>
            {t.sub && <p className={`mt-1 text-xs ${t.bad ? 'text-red-300' : 'text-gray-500'}`}>{t.sub}</p>}
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const n = data.tickets.filter(f.match).length;
            return (
              <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key} className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${filter === f.key ? 'bg-white text-gray-900 font-semibold' : 'bg-white/5 text-gray-300 hover:bg-white/10'}`}>
                {f.label} <span className="opacity-60">{n}</span>
              </button>
            );
          })}
        </div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ticket, client, subject…" className={`${input} sm:max-w-xs`} aria-label="Search tickets" />
      </div>

      <div className={`${card} mt-4 overflow-hidden`}>
        {list.length === 0 ? (
          <p className="py-16 text-center text-sm text-gray-500">{data.tickets.length ? 'No tickets in this view.' : 'No support requests yet. Clients can raise them from their dashboard.'}</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {list.map((t) => (
              <li key={t._id}>
                <Link href={`/admin/support/view?id=${t._id}`} className="flex items-start gap-4 px-5 py-4 hover:bg-white/[0.03] transition-colors">
                  <span className={`mt-2 w-2 h-2 shrink-0 rounded-full ${t.unreadByAdmin ? 'bg-indigo-400' : 'bg-transparent'}`} aria-label={t.unreadByAdmin ? 'Unread' : undefined} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={`truncate ${t.unreadByAdmin ? 'font-semibold text-white' : 'font-medium text-gray-200'}`}>{t.subject}</span>
                      <TicketStatusBadge status={t.status} />
                      {['urgent', 'high'].includes(t.priority) && <span className={`text-xs font-semibold ${PRIORITY[t.priority].cls}`}>{t.priority === 'urgent' ? '⚠ ' : ''}{PRIORITY[t.priority].label}</span>}
                    </span>
                    <span className="mt-1 block text-sm text-gray-400">{t.clientName} · {CATEGORY_LABELS[t.category]}</span>
                    {t.lastMessage && <span className="mt-1 block truncate text-sm text-gray-500">{t.lastMessage.author === 'admin' ? 'You: ' : ''}{t.lastMessage.body}</span>}
                  </span>
                  <span className="shrink-0 text-right text-xs text-gray-500">
                    <span className="hidden sm:block font-mono">{t.number}</span>
                    <span className="block mt-1">{timeAgo(t.lastActivityAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Log a request for a client">
        <form onSubmit={createTicket} className="space-y-4">
          <Field label="Client *">
            <select required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} className={input}>
              <option value="">Choose a client</option>
              {clients.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
            </select>
          </Field>
          <Field label="Subject *"><input required maxLength={200} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={input} /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Type">
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={input}>
                {Object.entries(CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className={input}>
                {Object.entries(PRIORITY).map(([v, p]) => <option key={v} value={v}>{p.label}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Message to the client *" hint="The client gets this by email, e.g. “As discussed on the phone, we will update the banner by Friday.”">
            <textarea required rows={4} maxLength={5000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${input} resize-y`} />
          </Field>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowNew(false)} className={btn.secondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btn.primary}>{saving ? 'Creating…' : 'Create & notify client'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
