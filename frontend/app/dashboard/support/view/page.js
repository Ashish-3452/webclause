'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import { btn, input, card, Spinner, Toast } from '../../../../components/agreements/ui';
import { TicketStatusBadge, Conversation } from '../../../../components/support/Ticket';
import { CATEGORY_LABELS } from '../../../../lib/tickets';
import { apiError, formatDate } from '../../../../lib/agreements';
import Logo from '../../../../components/brand/Logo';

function ClientTicket() {
  const params = useSearchParams();
  const id = params.get('id');
  const isNew = params.get('new') === '1';
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [rating, setRating] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'client')) router.push('/login');
  }, [authLoading, user, router]);

  const load = useCallback(
    () => api.get(`/tickets/mine/${id}`).then((r) => setData(r.data)).catch(() => setData(null)).finally(() => setLoading(false)),
    [id]
  );
  useEffect(() => {
    if (id && user) load();
  }, [id, user, load]);

  const send = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const r = await api.post(`/tickets/mine/${id}/reply`, { message: reply });
      setData({ ...data, ticket: r.data.ticket, canReply: true });
      setReply('');
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not send your reply') });
    } finally {
      setSending(false);
    }
  };

  const close = async () => {
    try {
      const r = await api.post(`/tickets/mine/${id}/close`, { rating: rating || undefined });
      setData({ ...data, ticket: r.data.ticket });
      setToast({ type: 'success', message: 'Thank you! The request is closed.' });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not close the request') });
    }
  };

  if (authLoading || (loading && user)) return <div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>;
  if (!data)
    return (
      <div className="min-h-screen bg-[#0B0C10] text-white flex flex-col items-center justify-center gap-3">
        <p className="text-xl">Request not found</p>
        <Link href="/dashboard/support" className="text-cyan-400 text-sm">← Back to support</Link>
      </div>
    );

  const t = data.ticket;
  const done = ['resolved', 'closed'].includes(t.status);

  return (
    <div className="min-h-screen bg-[#0B0C10] text-white">
      <Toast toast={toast} onClose={() => setToast(null)} />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-gradient-to-b from-indigo-500/10 to-transparent" />
      <div className="relative max-w-3xl mx-auto px-4 py-8 sm:py-12">
        <Link href="/" aria-label="WebClause home" className="inline-block mb-5"><Logo variant="light" className="h-9 w-auto" /></Link>
        <br />
        <Link href="/dashboard/support" className="text-sm text-gray-400 hover:text-white">← All requests</Link>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight break-words">{t.subject}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-400">
          <TicketStatusBadge status={t.status} audience="client" />
          <span className="font-mono text-xs">{t.number}</span>
          <span>{CATEGORY_LABELS[t.category]}</span>
          <span>Opened {formatDate(t.createdAt)}</span>
        </div>

        {isNew && (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm">
            <p className="font-semibold">Request received.</p>
            <p className="mt-0.5 text-gray-300">We have been notified and will reply here. You will also get an email when we respond.</p>
          </div>
        )}

        <div className={`${card} mt-6 p-4 sm:p-6`}>
          <Conversation messages={t.messages} me="client" />
        </div>

        {t.status === 'resolved' && (
          <div className={`${card} mt-6 p-5 sm:p-6`}>
            <p className="font-semibold">Is everything working now?</p>
            <p className="mt-1 text-sm text-gray-400">Rate our help and close the request, or reply below if something is still not right.</p>
            <div className="mt-4 flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setRating(n)} className={`text-2xl leading-none transition-colors ${n <= rating ? 'text-amber-400' : 'text-gray-600 hover:text-gray-400'}`}>★</button>
              ))}
            </div>
            <button onClick={close} className={`${btn.success} mt-4`}>Yes, close the request</button>
          </div>
        )}

        {data.canReply ? (
          <form onSubmit={send} className={`${card} mt-6 p-4 sm:p-5`}>
            <label htmlFor="reply" className="text-sm font-medium text-gray-300">{done ? 'Still need help? Reply to reopen this request' : 'Reply'}</label>
            <textarea id="reply" required rows={4} maxLength={5000} value={reply} onChange={(e) => setReply(e.target.value)} className={`${input} mt-2 resize-y`} placeholder="Write your message…" />
            <div className="mt-3 flex justify-end">
              <button type="submit" disabled={sending || reply.trim().length < 2} className={btn.primary}>{sending ? 'Sending…' : done ? 'Reopen & send' : 'Send reply'}</button>
            </div>
          </form>
        ) : (
          <p className="mt-6 text-center text-sm text-gray-500">This request is closed. <Link href="/dashboard/support" className="text-cyan-400">Open a new request</Link> if you need more help.</p>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0C10]" />}>
      <ClientTicket />
    </Suspense>
  );
}
