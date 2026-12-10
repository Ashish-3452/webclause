'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../utils/api';
import { btn, input, card, Field, Spinner, Toast } from '../../../components/agreements/ui';
import { TicketStatusBadge } from '../../../components/support/Ticket';
import { CATEGORY_LABELS, ACTIVE, timeAgo } from '../../../lib/tickets';
import { apiError } from '../../../lib/agreements';
import { PortalHeading } from '../../../components/portal/PortalShell';
import { useUploads, AttachPicker } from '../../../components/support/Attachments';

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
          <span className={`mt-2 w-2 h-2 shrink-0 rounded-full ${t.unread ? 'bg-indigo-400' : 'bg-transparent'}`} aria-label={t.unread ? 'New reply' : undefined} />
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
  const [tickets, setTickets] = useState(null);
  const [projects, setProjects] = useState([]);
  // Opened from "Ask for help" links as /dashboard/support?new=1 (the portal renders only in the browser)
  const [showForm, setShowForm] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('new') === '1');
  const [form, setForm] = useState({ subject: '', category: 'general', priority: 'normal', projectId: '', message: '' });
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);
  const uploads = useUploads();

  useEffect(() => {
    api.get('/tickets/mine').then((r) => {
      setTickets(r.data.tickets);
      if (!r.data.tickets.length) setShowForm(true);
    }).catch(() => setTickets([]));
    api.get('/client/projects').then((r) => setProjects(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const r = await api.post('/tickets', { ...form, attachments: uploads.ids });
      router.push(`/dashboard/support/view?id=${r.data.ticket._id}&new=1`);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not send your request') });
      setSending(false);
    }
  };

  if (tickets === null) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const active = tickets.filter((t) => ACTIVE.includes(t.status));
  const past = tickets.filter((t) => !ACTIVE.includes(t.status));

  return (
    <div className="max-w-4xl">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PortalHeading title="Support" text="Report a problem or ask for a change. We usually reply within one working day.">
      {!showForm && <button onClick={() => setShowForm(true)} className={btn.primary}>+ New request</button>}
      </PortalHeading>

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
          <Field label="Details *" hint="Which page, what you expected and what happened.">
            <textarea required={!uploads.count} rows={6} maxLength={5000} value={form.message} onChange={set('message')} onPaste={uploads.onPaste} className={`${input} resize-y`} />
          </Field>
          <AttachPicker uploads={uploads} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={sending || uploads.busy} className={btn.primary}>{sending ? 'Sending…' : uploads.busy ? 'Uploading…' : 'Send request'}</button>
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
  );
}
