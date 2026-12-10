'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import AgreementDocument from '../../../../components/agreements/AgreementDocument';
import StatusBadge from '../../../../components/agreements/StatusBadge';
import SignaturePad from '../../../../components/agreements/SignaturePad';
import { btn, input, card, Field, Modal, Toast, Spinner } from '../../../../components/agreements/ui';
import { formatINR, formatDate, apiError, AWAITING_CLIENT } from '../../../../lib/agreements';

import Logo from '../../../../components/brand/Logo';
function AgreementContent() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const padRef = useRef(null);
  const signRef = useRef(null);
  const [a, setA] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null); // 'changes' | 'decline'
  const [message, setMessage] = useState('');
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [consent, setConsent] = useState(false);
  const [justSigned, setJustSigned] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'client')) router.push('/login');
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!id || !user) return;
    api
      .get(`/client/agreements/${id}`)
      .then((res) => {
        setA(res.data);
        setName(res.data.clientDetails?.name || user.name || '');
      })
      .catch(() => setA(null))
      .finally(() => setLoading(false));
  }, [id, user]);

  const submitSignature = async () => {
    if (name.trim().length < 2) return setToast({ type: 'error', message: 'Please type your full name' });
    if (padRef.current?.isEmpty()) return setToast({ type: 'error', message: 'Please draw your signature in the box' });
    if (!consent) return setToast({ type: 'error', message: 'Please tick the confirmation checkbox' });
    setBusy(true);
    try {
      const res = await api.put(`/client/agreements/${id}/sign`, {
        name,
        designation,
        consent: true,
        signature: padRef.current.toDataURL(),
      });
      setA(res.data);
      setJustSigned(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Signing failed. Please try again.') });
    } finally {
      setBusy(false);
    }
  };

  const respond = async (kind) => {
    setBusy(true);
    try {
      const res =
        kind === 'changes'
          ? await api.post(`/client/agreements/${id}/request-changes`, { message })
          : await api.post(`/client/agreements/${id}/decline`, { reason: message });
      setA(res.data);
      setModal(null);
      setMessage('');
      setToast({ type: 'success', message: kind === 'changes' ? 'Thanks! We will update the agreement and send it back to you.' : 'We have recorded your response. Our team will reach out.' });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || (loading && user)) {
    return <div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>;
  }
  if (!a) {
    return (
      <div className="min-h-screen bg-[#0B0C10] text-white flex flex-col items-center justify-center gap-3">
        <p className="text-xl">Agreement not found</p>
        <Link href="/dashboard" className="text-cyan-400 hover:underline text-sm">← Back to dashboard</Link>
      </div>
    );
  }

  const canSign = AWAITING_CLIENT.includes(a.status);
  const firstPayment = a.paymentSchedule?.[0];

  return (
    <div className="min-h-screen bg-[#0B0C10] text-white">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-96 bg-gradient-to-b from-cyan-500/10 to-transparent no-print" />
      <div className="relative max-w-6xl mx-auto px-4 py-8 sm:py-12">
        {/* Top bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/" aria-label="WebClause home" className="inline-block mb-5">
              <Logo variant="light" className="h-9 w-auto" />
            </Link>
            <br />
            <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">← My dashboard</Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-2">{a.title}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-400">
              <StatusBadge status={a.status} />
              <span className="font-mono text-xs">{a.number}</span>
              {a.total > 0 && <span className="text-white font-medium">{formatINR(a.total)}</span>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className={btn.secondary}>⤓ Download PDF</button>
            {canSign && (
              <button onClick={() => signRef.current?.scrollIntoView({ behavior: 'smooth' })} className={btn.primary}>
                Review & sign ↓
              </button>
            )}
          </div>
        </div>

        {/* Status banners */}
        <div className="no-print space-y-3 mb-6">
          {justSigned && (
            <Banner tone="emerald" title="🎉 Thank you! Your signature has been recorded.">
              A confirmation has been emailed to you. Our team will countersign shortly.
              {firstPayment?.amount > 0 && <> Your first payment of <b>{formatINR(firstPayment.amount)}</b> ({firstPayment.label}) is due {firstPayment.due?.toLowerCase()}.</>}
              {a.advanceInvoiceId && (
                <Link href={`/dashboard/invoices/view?id=${a.advanceInvoiceId}`} className={`${btn.primary} mt-3 flex w-fit`}>
                  Pay {formatINR(firstPayment?.amount)} advance & start the project →
                </Link>
              )}
            </Banner>
          )}
          {canSign && a.validUntil && (
            <Banner tone="cyan" title="Please review and sign">
              This offer is valid until <b>{formatDate(a.validUntil)}</b>. Have a question? Request changes below or WhatsApp us.
            </Banner>
          )}
          {!justSigned && a.status === 'signed' && <Banner tone="teal" title="You signed this agreement">Awaiting countersignature from our team.</Banner>}
          {a.status === 'active' && <Banner tone="emerald" title="This agreement is active">Signed by both parties. Download a copy for your records.</Banner>}
          {(() => {
            const unpaid = (a.paymentSchedule || []).find((m) => m.status === 'invoiced' && m.invoiceId);
            return unpaid && !justSigned ? (
              <Banner tone="cyan" title={`${unpaid.label}: ${formatINR(unpaid.amount)} is due`}>
                <Link href={`/dashboard/invoices/view?id=${unpaid.invoiceId}`} className="text-cyan-300 underline">View invoice & pay →</Link>
              </Banner>
            ) : null;
          })()}
          {a.status === 'changes_requested' && <Banner tone="amber" title="Changes requested">We received your request and will send an updated agreement soon.</Banner>}
          {a.status === 'expired' && <Banner tone="amber" title="This offer has expired">Please contact us and we will send you a fresh agreement.</Banner>}
          {a.status === 'declined' && <Banner tone="red" title="You declined this agreement">Changed your mind? Contact us anytime.</Banner>}
          {a.status === 'cancelled' && <Banner tone="red" title="This agreement was cancelled">Please contact us if you have any questions.</Banner>}
        </div>

        <div className="print-area">
          <AgreementDocument agreement={a} />
        </div>

        {/* Sign panel */}
        {canSign && (
          <section ref={signRef} className={`no-print ${card} mt-8 p-6 sm:p-8 scroll-mt-6`}>
            <h2 className="text-xl font-semibold">Sign this agreement</h2>
            <p className="text-sm text-gray-400 mt-1 mb-6">Your signature, the time and your IP address are recorded securely as part of the audit trail.</p>

            <div className="grid sm:grid-cols-2 gap-4 mb-5">
              <Field label="Full name *"><input className={input} value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Designation (optional)"><input className={input} placeholder="e.g. Owner, Director" value={designation} onChange={(e) => setDesignation(e.target.value)} /></Field>
            </div>

            <SignaturePad ref={padRef} />

            <label className="flex items-start gap-3 mt-5 cursor-pointer select-none">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-4 h-4 accent-cyan-400" />
              <span className="text-sm text-gray-300">
                I have read and agree to this agreement, including the scope, payment schedule and terms & conditions, and I am authorised to sign it on behalf of the Client. I agree that my electronic signature is legally binding.
              </span>
            </label>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 mt-6 pt-6 border-t border-white/10">
              <div className="flex gap-2">
                <button onClick={() => { setMessage(''); setModal('changes'); }} className={btn.secondary}>Request changes</button>
                <button onClick={() => { setMessage(''); setModal('decline'); }} className={btn.ghost}>Decline</button>
              </div>
              <button disabled={busy || !consent} onClick={submitSignature} className={btn.primary + ' sm:min-w-[200px]'}>
                {busy ? 'Signing…' : `Sign & accept${a.total ? ` · ${formatINR(a.total)}` : ''}`}
              </button>
            </div>
          </section>
        )}
      </div>

      <Modal open={modal === 'changes'} onClose={() => setModal(null)} title="Request changes">
        <p className="text-sm text-gray-400 mb-4">Tell us what you would like to change: scope, price, timeline or terms. We will update the agreement and send it back.</p>
        <textarea rows={5} autoFocus className={input} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="e.g. Please add a blog section and split the payment into 3 parts." />
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy || message.trim().length < 5} onClick={() => respond('changes')} className={btn.primary}>Send request</button>
        </div>
      </Modal>

      <Modal open={modal === 'decline'} onClose={() => setModal(null)} title="Decline agreement">
        <p className="text-sm text-gray-400 mb-4">We are sorry to hear that. Could you tell us why? It helps us serve you better. You can also <button className="text-cyan-400 underline" onClick={() => setModal('changes')}>request changes</button> instead.</p>
        <textarea rows={4} className={input} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Reason (optional)" />
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className={btn.secondary}>Go back</button>
          <button disabled={busy} onClick={() => respond('decline')} className={btn.danger}>Decline agreement</button>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function Banner({ tone, title, children }) {
  const tones = {
    emerald: 'border-emerald-500/30 bg-emerald-500/10',
    cyan: 'border-cyan-500/30 bg-cyan-500/10',
    teal: 'border-teal-500/30 bg-teal-500/10',
    amber: 'border-amber-500/30 bg-amber-500/10',
    red: 'border-red-500/30 bg-red-500/10',
  };
  return (
    <div className={`rounded-2xl border px-5 py-4 ${tones[tone]}`}>
      <p className="font-semibold">{title}</p>
      <div className="text-sm text-gray-300 mt-0.5">{children}</div>
    </div>
  );
}

export default function AgreementDetail() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0B0C10] flex items-center justify-center"><Spinner /></div>}>
      <AgreementContent />
    </Suspense>
  );
}
