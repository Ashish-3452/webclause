'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { btn, input, card, Field, Spinner, Toast } from '../../../components/agreements/ui';
import { TicketStatusBadge } from '../../../components/support/Ticket';
import { CATEGORY_LABELS, ACTIVE, timeAgo } from '../../../lib/tickets';
import { apiError } from '../../../lib/agreements';
import Logo from '../../../components/brand/Logo';

const PRIORITY_CHOICES = [
  ['normal', 'Normal'],
  ['high', 'High: affecting my business'],
  ['urgent', 'Urgent: website is down'],
];

function TicketList({ items }) {
  return (
    <ul className="divide-y divide-white/5">
      {items.map((t) => (
        <li key={t._id}>
          <Link href={`/dashboard/support/view?id=${t._id}`} className="flex items-start gap-4 px-5 py-4 hover:bg-white/[0.03] transition-colors">
            <span className={`mt-2 w-2 h-2 shrink-0 rounded-full ${t.unread ? 'bg-cyan-400' : 'bg-transparent'}`} aria-label={t.unread ? 'New reply' : undefined} />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className={`truncate ${t.unread ? 'font-semibold text-white' : 'font-medium text-gray-200'}`}>{t.subject}</span>
                <TicketStatusBadge status={t.status} audience="client" />
              </span>
              <span className="mt-1 block truncate text-sm text-gray-500">
                {t.lastMessage ? `${t.lastMessage.author === 'admin' ? 'WebClause: ' : t.lastMessage.author === 'client' ? 'You: ' : ''}${t.lastMessage.body}` : ''}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs text-gray-500">
              <span className="hidden sm:block font-mono">{t.number}</span>
              <span className="block mt-1">{timeAgo(t.lastActivityAt)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ClientSupport() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState(null);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: '', category: 'general', priority: 'normal', projectId: '', message: '' });
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'client')) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user || user.role !== 'client') return;
    api.get('/tickets/mine').then((r) => {
      setTickets(r.data.tickets);
      if (!r.data.tickets.length) setShowForm(true);
    }).catch(() => setTickets([]));
    api.get('/client/projects').then((r) => setProjects(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, [user]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const r = await api.post('/tickets', form);
      router.push(`/dashboard/support/view?id=${r.data.ticket._id}&new=1`);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not send your request') });
      setSending(false);
    }
  };

  if (authLoading || tickets === null) return <div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>;

  const active = tickets.filter((t) => ACTIVE.includes(t.status));
  const past = tickets.filter((t) => !ACTIVE.includes(t.status));

  return (
    <div className="min-h-screen bg-[#0B0C10] text-white">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-500/10 to-transparent" />
      <div className="relative max-w-4xl mx-auto px-4 py-8 sm:py-12">
        <Link href="/" aria-label="WebClause home" className="inline-block mb-5"><Logo variant="light" className="h-9 w-auto" /></Link>
        <br />
        <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← My dashboard</Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Support</h1>
            <p className="mt-1 text-sm text-gray-400">Report a problem or ask for a change. We usually reply within one working day.</p>
          </div>
          {!showForm && <button onClick={() => setShowForm(true)} className={btn.primary}>+ New request</button>}
        </div>

        {showForm && (
          <form onSubmit={submit} className={`${card} mt-6 p-5 sm:p-6 space-y-4`}>
            <h2 className="font-semibold">New request</h2>
            <Field label="Subject *">
              <input required maxLength={200} value={form.subject} onChange={set('subject')} className={input} placeholder="e.g. Contact form is not sending emails" />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="What is it about?">
                <select value={form.category} onChange={set('category')} className={input}>
                  {Object.entries(CATEGORY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </Field>
              <Field label="How urgent?">
                <select value={form.priority} onChange={set('priority')} className={input}>
                  {PRIORITY_CHOICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </Field>
            </div>
            {projects.length > 1 && (
              <Field label="Which project?">
                <select value={form.projectId} onChange={set('projectId')} className={input}>
                  <option value="">Not specific to a project</option>
                  {projects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
                </select>
              </Field>
            )}
            <Field label="Details *" hint="Which page, what you expected and what happened. Paste links to screenshots (Google Drive etc.) if you have them.">
              <textarea required rows={6} maxLength={5000} value={form.message} onChange={set('message')} className={`${input} resize-y`} />
            </Field>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={sending} className={btn.primary}>{sending ? 'Sending…' : 'Send request'}</button>
              {tickets.length > 0 && <button type="button" onClick={() => setShowForm(false)} className={btn.secondary}>Cancel</button>}
            </div>
            {form.priority === 'urgent' && <p className="text-xs text-amber-300">If your website is down, please also call or WhatsApp us so we can act right away.</p>}
          </form>
        )}

        {active.length > 0 && (
          <section className={`${card} mt-6 overflow-hidden`}>
            <h2 className="px-5 pt-5 pb-2 font-semibold">Open requests</h2>
            <TicketList items={active} />
          </section>
        )}
        {past.length > 0 && (
          <section className={`${card} mt-6 overflow-hidden`}>
            <h2 className="px-5 pt-5 pb-2 font-semibold text-gray-300">Past requests</h2>
            <TicketList items={past} />
          </section>
        )}
      </div>
    </div>
  );
}
