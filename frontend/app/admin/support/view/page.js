'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';
import { btn, input, card, Spinner, Toast } from '../../../../components/agreements/ui';
import { TicketStatusBadge, Conversation } from '../../../../components/support/Ticket';
import { CATEGORY_LABELS, PRIORITY, TICKET_STATUS } from '../../../../lib/tickets';
import { useUploads, AttachPicker } from '../../../../components/support/Attachments';
import { apiError, formatDate } from '../../../../lib/agreements';

const QUICK_REPLIES = [
  ['Looking into it', 'Thanks for letting us know. We are looking into this now and will update you here shortly.'],
  ['Need details', 'Thanks for reaching out. Could you share the page link and attach a screenshot of the problem here? It will help us fix it faster.'],
  ['Fixed', 'This is fixed now. Please check and let us know if everything looks right on your side.'],
];

const AFTER = [
  ['waiting_on_client', 'Waiting on client'],
  ['in_progress', 'Keep in progress'],
  ['resolved', 'Mark resolved'],
];

const waLink = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  return d.length >= 10 ? `https://wa.me/${d.length === 10 ? `91${d}` : d}` : null;
};

function AdminTicket() {
  const id = useSearchParams().get('id');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [internal, setInternal] = useState(false);
  const [after, setAfter] = useState('waiting_on_client');
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState(null);
  const uploads = useUploads();

  const load = useCallback(() => api.get(`/tickets/${id}`).then((r) => { setData(r.data); window.dispatchEvent(new Event('tickets:changed')); }).catch(() => setData(null)).finally(() => setLoading(false)), [id]);
  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const send = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const r = await api.post(`/tickets/${id}/reply`, { message: reply, internal, status: internal ? undefined : after, attachments: uploads.ids });
      setData({ ...data, ticket: r.data.ticket });
      setReply('');
      uploads.reset();
      setToast({ type: 'success', message: internal ? 'Note saved (not visible to the client)' : 'Reply sent and emailed to the client' });
      setInternal(false);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not send') });
    } finally {
      setSending(false);
    }
  };

  const update = async (patch) => {
    try {
      const r = await api.put(`/tickets/${id}`, patch);
      setData({ ...data, ticket: r.data.ticket });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not update') });
    }
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;
  if (!data) return <div className="py-24 text-center"><p className="text-xl">Ticket not found</p><Link href="/admin/support" className="text-indigo-400 text-sm">← Back to support</Link></div>;

  const { ticket: t, client, projects, history, meta } = data;
  const wa = waLink(client?.phone);
  const select = 'w-full rounded-xl bg-gray-950/60 border border-white/10 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500/60';

  return (
    <div className="max-w-7xl mx-auto">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <Link href="/admin/support" className="text-sm text-gray-400 hover:text-white">← All tickets</Link>
      <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight break-words">{t.subject}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-400">
        <TicketStatusBadge status={t.status} />
        <span className="font-mono text-xs">{t.number}</span>
        <span className={PRIORITY[t.priority].cls}>{t.priority === 'urgent' ? '⚠ ' : ''}{PRIORITY[t.priority].label} priority</span>
        <span>Opened {formatDate(t.createdAt, true)}</span>
        {t.rating && <span className="text-amber-300">{'★'.repeat(t.rating)}<span className="text-gray-600">{'★'.repeat(5 - t.rating)}</span></span>}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="min-w-0 space-y-6">
          <div className={`${card} p-4 sm:p-6`}>
            <Conversation messages={t.messages} me="admin" />
          </div>

          <form onSubmit={send} className={`${card} p-4 sm:p-5 ${internal ? 'ring-1 ring-amber-400/40' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl bg-white/5 p-1 text-sm" role="tablist">
                <button type="button" role="tab" aria-selected={!internal} onClick={() => setInternal(false)} className={`rounded-lg px-3 py-1.5 ${!internal ? 'bg-white text-gray-900 font-semibold' : 'text-gray-400'}`}>Reply to client</button>
                <button type="button" role="tab" aria-selected={internal} onClick={() => setInternal(true)} className={`rounded-lg px-3 py-1.5 ${internal ? 'bg-amber-400 text-gray-900 font-semibold' : 'text-gray-400'}`}>Internal note</button>
              </div>
              {!internal && (
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map(([label, text]) => (
                    <button key={label} type="button" onClick={() => setReply(text)} className={btn.ghost}>{label}</button>
                  ))}
                </div>
              )}
            </div>
            <label htmlFor="reply" className="sr-only">{internal ? 'Internal note' : 'Reply'}</label>
            <textarea id="reply" required={!uploads.count} onPaste={uploads.onPaste} rows={5} maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} className={`${input} mt-3 resize-y`} placeholder={internal ? 'Only your team can see this note.' : `Write to ${t.clientName.split(' ')[0] || 'the client'}…`} />
            <AttachPicker uploads={uploads} className="mt-3" />
            <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
              {!internal && (
                <label className="flex items-center gap-2 text-sm text-gray-400">
                  After sending
                  <select value={after} onChange={(e) => setAfter(e.target.value)} className="rounded-lg bg-gray-950/60 border border-white/10 px-2.5 py-1.5 text-sm text-white">
                    {AFTER.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
              )}
              <button type="submit" disabled={sending || uploads.busy || (reply.trim().length < 2 && !uploads.count)} className={internal ? btn.secondary : btn.primary}>
                {sending ? 'Saving…' : uploads.busy ? 'Uploading…' : internal ? 'Save note' : 'Send reply'}
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-6">
          <div className={`${card} p-5 space-y-3`}>
            <label className="block text-xs font-medium text-gray-400">Status
              <select value={t.status} onChange={(e) => update({ status: e.target.value })} className={`${select} mt-1.5`}>
                {meta.statuses.map((s) => <option key={s} value={s}>{TICKET_STATUS[s].label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-medium text-gray-400">Priority
              <select value={t.priority} onChange={(e) => update({ priority: e.target.value })} className={`${select} mt-1.5`}>
                {meta.priorities.map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-medium text-gray-400">Type
              <select value={t.category} onChange={(e) => update({ category: e.target.value })} className={`${select} mt-1.5`}>
                {meta.categories.map((c) => <option key={c.value} value={c.value}>{CATEGORY_LABELS[c.value]}</option>)}
              </select>
            </label>
          </div>

          <div className={`${card} p-5 text-sm`}>
            <p className="text-xs uppercase tracking-wider text-gray-500">Client</p>
            <p className="mt-2 font-semibold text-white">{client?.name || t.clientName}</p>
            {client?.company && <p className="text-gray-400">{client.company}</p>}
            <a href={`mailto:${client?.email || t.clientEmail}`} className="mt-2 block truncate text-indigo-400 hover:underline">{client?.email || t.clientEmail}</a>
            {client?.phone && <a href={`tel:${client.phone}`} className="block text-gray-300 hover:underline">{client.phone}</a>}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn.secondary} mt-3 w-full`}>WhatsApp client</a>}
            {projects?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs uppercase tracking-wider text-gray-500">Projects</p>
                <ul className="mt-2 space-y-1">
                  {projects.map((p) => <li key={p._id} className={String(p._id) === String(t.projectId) ? 'text-white font-medium' : 'text-gray-400'}>{p.title} <span className="text-xs text-gray-500">· {p.status}</span></li>)}
                </ul>
              </div>
            )}
            {history?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs uppercase tracking-wider text-gray-500">Other tickets</p>
                <ul className="mt-2 space-y-1.5">
                  {history.map((h) => (
                    <li key={h._id}><Link href={`/admin/support/view?id=${h._id}`} className="block truncate text-gray-300 hover:text-white hover:underline">{h.subject} <span className="text-xs text-gray-500">· {TICKET_STATUS[h.status].label}</span></Link></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><Spinner /></div>}>
      <AdminTicket />
    </Suspense>
  );
}
