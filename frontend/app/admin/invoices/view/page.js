'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../../../../utils/api';
import InvoiceDocument from '../../../../components/invoices/InvoiceDocument';
import InvoiceStatusBadge from '../../../../components/invoices/InvoiceStatusBadge';
import { btn, input, card, Field, Modal, Toast, Spinner } from '../../../../components/agreements/ui';
import { formatINR, formatDate, toDateInput, apiError } from '../../../../lib/agreements';
import { METHOD_LABELS, OPEN_STATUSES, amountDue, dueLabel } from '../../../../lib/invoices';

const EVENT_LABELS = {
  created: 'Invoice created', edited: 'Edited', sent: 'Sent to client', reminder: 'Reminder sent',
  payment: 'Payment received', paid: 'Fully paid', payment_removed: 'Payment entry removed', cancelled: 'Cancelled',
};

function InvoiceAdminView() {
  const router = useRouter();
  const id = useSearchParams().get('id');
  const [inv, setInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [pay, setPay] = useState({ amount: '', method: 'upi', reference: '', paidAt: toDateInput(new Date()), note: '' });

  const load = useCallback(
    () =>
      api
        .get(`/invoices/${id}`)
        .then((res) => setInv(res.data))
        .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load invoice') }))
        .finally(() => setLoading(false)),
    [id]
  );
  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const act = async (fn, message) => {
    setBusy(true);
    try {
      const res = await fn();
      setModal(null);
      setToast({ type: 'success', message: typeof message === 'function' ? message(res) : message });
      await load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner /></div>;
  if (!inv) return <div className="text-center py-24"><p>Invoice not found</p><Link href="/admin/invoices" className="text-indigo-400 text-sm">← Back</Link></div>;

  const due = amountDue(inv);
  const open = OPEN_STATUSES.includes(inv.status);
  const editable = !inv.payments?.length && ['draft', 'sent'].includes(inv.status);
  const portalLink = typeof window !== 'undefined' ? `${window.location.origin}/dashboard/invoices/view?id=${inv._id}` : '';
  const phone = (inv.clientDetails?.phone || '').replace(/\D/g, '');
  const waText = encodeURIComponent(
    `Hi ${inv.clientDetails?.name || ''}, this is a gentle reminder from WebClause for invoice ${inv.number} of ${formatINR(due)}${inv.dueDate ? ` (due ${formatDate(inv.dueDate)})` : ''}. You can view and pay it here: ${portalLink}`
  );
  const waLink = `https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${waText}`;

  const openPayment = () => {
    setPay({ amount: String(due), method: 'upi', reference: '', paidAt: toDateInput(new Date()), note: '' });
    setModal('payment');
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="no-print flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <Link href="/admin/invoices" className={btn.ghost}>← Invoices</Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2 font-mono">{inv.number}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-400">
            <InvoiceStatusBadge invoice={inv} />
            <span>{inv.clientDetails?.name}</span>
            <span>·</span>
            <span className="text-white font-medium">{formatINR(inv.total)}</span>
            {dueLabel(inv) && <span className="text-xs">{dueLabel(inv)}</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className={btn.secondary}>⤓ Print / PDF</button>
          {editable && <Link href={`/admin/invoices/edit?id=${inv._id}`} className={btn.secondary}>Edit</Link>}
          {inv.status === 'draft' && (
            <button disabled={busy} onClick={() => act(() => api.post(`/invoices/${id}/send`), (r) => (r.data.emailed ? 'Invoice emailed to client' : 'Marked as sent (email not delivered)'))} className={btn.primary}>Send to client</button>
          )}
          {open && <button onClick={openPayment} className={btn.success}>+ Record payment</button>}
        </div>
      </div>

      <div className="grid xl:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="print-area min-w-0">
          <InvoiceDocument invoice={inv} payment={inv.payment} />
        </div>

        <aside className="no-print space-y-4 xl:sticky xl:top-4">
          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400">Balance due</p>
            <p className={`text-3xl font-bold mt-1 tabular-nums ${due > 0 && inv.status !== 'cancelled' ? 'text-white' : 'text-emerald-400'}`}>{inv.status === 'cancelled' ? '—' : formatINR(due)}</p>
            <p className="text-xs text-gray-500 mt-1">Paid {formatINR(inv.amountPaid)} of {formatINR(inv.total)}</p>
            <div className="h-1.5 rounded-full bg-white/10 mt-3 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400" style={{ width: `${Math.min(100, (inv.amountPaid / (inv.total || 1)) * 100)}%` }} />
            </div>
          </div>

          {open && (
            <div className={`${card} p-3 grid gap-1`}>
              <p className="px-3 pt-1 pb-2 text-xs uppercase tracking-wider text-gray-400">Collect payment</p>
              <button disabled={busy} onClick={() => act(() => api.post(`/invoices/${id}/send`), (r) => (r.data.emailed ? 'Reminder emailed' : 'Reminder logged (email not delivered)'))} className="text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/5">✉ Email reminder</button>
              {phone && <a href={waLink} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/5">💬 WhatsApp reminder</a>}
              <button onClick={() => navigator.clipboard.writeText(portalLink).then(() => setToast({ type: 'success', message: 'Payment link copied' }))} className="text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/5">🔗 Copy payment link</button>
            </div>
          )}

          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Details</p>
            <dl className="space-y-2 text-sm">
              {inv.agreementId && (
                <div className="flex justify-between gap-2"><dt className="text-gray-500">Agreement</dt><dd><Link className="text-indigo-400 font-mono text-xs" href={`/admin/agreements/view?id=${inv.agreementId._id}`}>{inv.agreementId.number}</Link></dd></div>
              )}
              <div className="flex justify-between gap-2"><dt className="text-gray-500">Issued</dt><dd>{formatDate(inv.issueDate)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-gray-500">Due</dt><dd>{formatDate(inv.dueDate)}</dd></div>
              <div className="flex justify-between gap-2"><dt className="text-gray-500">Online pay</dt><dd>{inv.payment?.online ? <span className="text-emerald-400">On{inv.payment.testMode ? ' (test)' : ''}</span> : <span className="text-gray-500">Off</span>}</dd></div>
            </dl>
          </div>

          {inv.payments?.length > 0 && (
            <div className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Payments</p>
              <ul className="space-y-3">
                {inv.payments.map((p) => (
                  <li key={p._id} className="flex items-start justify-between gap-2 text-sm">
                    <div>
                      <p className="text-emerald-300 font-medium">{formatINR(p.amount)}</p>
                      <p className="text-[11px] text-gray-500">{METHOD_LABELS[p.method]} · {formatDate(p.paidAt)}{p.reference ? ` · ${p.reference}` : ''}</p>
                    </div>
                    {p.method !== 'razorpay' && (
                      <button
                        disabled={busy}
                        onClick={() => window.confirm('Remove this payment entry?') && act(() => api.delete(`/invoices/${id}/payments/${p._id}`), 'Payment entry removed')}
                        className="text-[11px] text-gray-500 hover:text-red-400"
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-4">Activity</p>
            <ol className="relative border-l border-white/10 ml-1.5 space-y-3">
              {[...(inv.events || [])].reverse().map((e, i) => (
                <li key={i} className="pl-4 relative">
                  <span className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${e.type === 'payment' || e.type === 'paid' ? 'bg-emerald-400' : 'bg-gray-500'}`} />
                  <p className="text-sm text-gray-200">{EVENT_LABELS[e.type] || e.type}</p>
                  <p className="text-[11px] text-gray-500">{formatDate(e.at, true)}{e.byName ? ` · ${e.byName}` : ''}</p>
                  {e.note && <p className="text-xs text-gray-400">{e.note}</p>}
                </li>
              ))}
            </ol>
          </div>

          {(!inv.payments?.length && inv.status !== 'cancelled') && (
            <div className={`${card} p-3 grid gap-1`}>
              {inv.status === 'draft' ? (
                <button onClick={() => window.confirm('Delete this draft invoice?') && api.delete(`/invoices/${id}`).then(() => router.push('/admin/invoices')).catch((err) => setToast({ type: 'error', message: apiError(err) }))} className="text-left px-3 py-2 rounded-lg text-sm text-red-300 hover:bg-red-500/10">🗑 Delete draft</button>
              ) : (
                <button onClick={() => window.confirm('Cancel this invoice? It stays in your records.') && act(() => api.post(`/invoices/${id}/cancel`), 'Invoice cancelled')} className="text-left px-3 py-2 rounded-lg text-sm text-red-300 hover:bg-red-500/10">⊘ Cancel invoice</button>
              )}
            </div>
          )}
          {inv.internalNotes && <div className={`${card} p-5 text-sm text-gray-300 whitespace-pre-line`}><p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Internal notes</p>{inv.internalNotes}</div>}
        </aside>
      </div>

      <Modal open={modal === 'payment'} onClose={() => setModal(null)} title="Record payment">
        <p className="text-sm text-gray-400 mb-4">For payments received outside the portal (UPI, bank transfer, cash). The client gets an email receipt.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Amount (due ${formatINR(due)})`}><input type="number" min="0" className={input} value={pay.amount} onChange={(e) => setPay({ ...pay, amount: e.target.value })} /></Field>
          <Field label="Method">
            <select className={input} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>
              {Object.entries(METHOD_LABELS).filter(([k]) => k !== 'razorpay').map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <Field label="Reference (UTR / cheque no.)"><input className={input} value={pay.reference} onChange={(e) => setPay({ ...pay, reference: e.target.value })} /></Field>
          <Field label="Date received"><input type="date" className={input} max={toDateInput(new Date())} value={pay.paidAt} onChange={(e) => setPay({ ...pay, paidAt: e.target.value })} /></Field>
          <Field label="Note" className="col-span-2"><input className={input} value={pay.note} onChange={(e) => setPay({ ...pay, note: e.target.value })} /></Field>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={() => act(() => api.post(`/invoices/${id}/payments`, { ...pay, amount: Number(pay.amount) }), 'Payment recorded & receipt sent')} className={btn.success}>Save payment</button>
        </div>
      </Modal>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function InvoiceViewPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Spinner /></div>}>
      <InvoiceAdminView />
    </Suspense>
  );
}
