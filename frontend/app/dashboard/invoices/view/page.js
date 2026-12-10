'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import InvoiceDocument from '../../../../components/invoices/InvoiceDocument';
import InvoiceStatusBadge from '../../../../components/invoices/InvoiceStatusBadge';
import PayNowButton from '../../../../components/invoices/PayNowButton';
import { btn, card, Toast, Spinner } from '../../../../components/agreements/ui';
import { formatINR, formatDate } from '../../../../lib/agreements';
import { OPEN_STATUSES, amountDue, dueLabel, displayStatus } from '../../../../lib/invoices';

import Logo from '../../../../components/brand/Logo';
function ClientInvoice() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [inv, setInv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'client')) router.push('/login');
  }, [authLoading, user, router]);

  const load = useCallback(
    () =>
      api
        .get(`/client/invoices/${id}`)
        .then((res) => setInv(res.data))
        .catch(() => setInv(null))
        .finally(() => setLoading(false)),
    [id]
  );

  useEffect(() => {
    if (id && user) load();
  }, [id, user, load]);

  // A "pending" payment is confirmed by the webhook a few seconds later: poll briefly
  useEffect(() => {
    if (result?.type !== 'pending') return;
    let tries = 0;
    const t = setInterval(async () => {
      tries += 1;
      const res = await api.get(`/client/invoices/${id}`).catch(() => null);
      if (res?.data?.status === 'paid' || tries > 10) {
        clearInterval(t);
        if (res?.data) setInv(res.data);
        if (res?.data?.status === 'paid') setResult({ type: 'success', message: 'Payment confirmed! A receipt has been emailed to you.' });
      }
    }, 3000);
    return () => clearInterval(t);
  }, [result, id]);

  const onResult = (r) => {
    setResult(r);
    if (r.invoice) setInv(r.invoice);
    if (r.type === 'error') setToast({ type: 'error', message: r.message });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (authLoading || (loading && user)) return <div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>;
  if (!inv)
    return (
      <div className="min-h-screen bg-[#0B0C10] text-white flex flex-col items-center justify-center gap-3">
        <p className="text-xl">Invoice not found</p>
        <Link href="/dashboard" className="text-cyan-400 text-sm">← Back to dashboard</Link>
      </div>
    );

  const due = amountDue(inv);
  const canPay = OPEN_STATUSES.includes(inv.status) && due > 0;
  const p = inv.payment || {};

  return (
    <div className="min-h-screen bg-[#0B0C10] text-white">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-gradient-to-b from-cyan-500/10 to-transparent no-print" />
      <div className="relative max-w-6xl mx-auto px-4 py-8 sm:py-12">
        <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/" aria-label="WebClause home" className="inline-block mb-5">
              <Logo variant="light" className="h-9 w-auto" />
            </Link>
            <br />
            <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← My dashboard</Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">{inv.title || 'Invoice'}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-400">
              <InvoiceStatusBadge invoice={inv} />
              <span className="font-mono text-xs">{inv.number}</span>
              {dueLabel(inv) && <span className={displayStatus(inv) === 'overdue' ? 'text-red-400' : ''}>{dueLabel(inv)}</span>}
            </div>
          </div>
          <button onClick={() => window.print()} className={btn.secondary}>⤓ Download {inv.status === 'paid' ? 'receipt' : 'invoice'}</button>
        </div>

        {result?.type === 'success' && (
          <div className="no-print mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4">
            <p className="font-semibold">🎉 {result.message}</p>
            <p className="text-sm text-gray-300 mt-0.5">Thank you! Our team has been notified{inv.agreementId ? ' and your project moves ahead' : ''}.</p>
          </div>
        )}
        {result?.type === 'pending' && (
          <div className="no-print mb-6 rounded-2xl border border-blue-500/30 bg-blue-500/10 px-5 py-4 flex items-center gap-3">
            <Spinner className="w-5 h-5" />
            <p className="text-sm">{result.message} <b>Please do not pay again.</b></p>
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
          <div className="print-area min-w-0">
            <InvoiceDocument invoice={inv} payment={p} />
          </div>

          <aside className="no-print space-y-4 lg:sticky lg:top-6">
            <div className={`${card} p-6`}>
              <p className="text-xs uppercase tracking-wider text-gray-400">{inv.status === 'paid' ? 'Paid in full' : 'Amount due'}</p>
              <p className={`text-3xl font-bold mt-1 tabular-nums ${inv.status === 'paid' ? 'text-emerald-400' : ''}`}>{formatINR(inv.status === 'paid' ? inv.total : due)}</p>
              {inv.dueDate && canPay && <p className="text-xs text-gray-500 mt-1">Due by {formatDate(inv.dueDate)}</p>}

              {canPay && p.online && (
                <>
                  <PayNowButton invoiceId={inv._id} amount={due} onResult={onResult} className="w-full mt-5 py-3" />
                  <p className="text-[11px] text-gray-500 mt-3 text-center">🔒 Secured by Razorpay · UPI, cards, net banking, wallets</p>
                  {p.testMode && <p className="text-[11px] text-amber-300 mt-1 text-center">Test mode: no real money will be charged</p>}
                </>
              )}

              {canPay && (p.upiId || p.bankDetails) && (
                <div className={`${p.online ? 'mt-5 pt-5 border-t border-white/10' : 'mt-5'} text-sm`}>
                  <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">{p.online ? 'Or pay directly' : 'How to pay'}</p>
                  {p.upiId && (
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                      <span className="font-mono text-xs truncate">{p.upiId}</span>
                      <button onClick={() => navigator.clipboard.writeText(p.upiId).then(() => setToast({ type: 'success', message: 'UPI ID copied' }))} className="text-xs text-cyan-400 shrink-0">Copy</button>
                    </div>
                  )}
                  {p.bankDetails && <p className="text-xs text-gray-400 mt-2 whitespace-pre-line">{p.bankDetails}</p>}
                  <p className="text-[11px] text-gray-500 mt-2">Mention <b className="text-gray-300">{inv.number}</b> in remarks. We confirm direct payments within 1 working day.</p>
                </div>
              )}
              {canPay && !p.online && !p.upiId && !p.bankDetails && (
                <p className="text-sm text-gray-400 mt-4">Our team will share payment details with you. Questions? WhatsApp us anytime.</p>
              )}
            </div>
            {inv.agreementId && (
              <Link href={`/dashboard/agreements/view?id=${inv.agreementId}`} className={`${card} block p-4 text-sm text-gray-300 hover:border-white/20`}>📄 View related agreement →</Link>
            )}
          </aside>
        </div>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function ClientInvoicePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>}>
      <ClientInvoice />
    </Suspense>
  );
}
