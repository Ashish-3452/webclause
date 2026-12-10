'use client';

import { Suspense, useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import AgreementDocument from '../../../../components/agreements/AgreementDocument';
import StatusBadge from '../../../../components/agreements/StatusBadge';
import SignaturePad from '../../../../components/agreements/SignaturePad';
import { btn, input, card, Field, Modal, Toast, Spinner } from '../../../../components/agreements/ui';
import { formatINR, formatDate, apiError, EVENT_LABELS, STATUS_META, EDITABLE_STATUSES, AWAITING_CLIENT, LOCKED_STATUSES } from '../../../../lib/agreements';

function AgreementAdminView() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const { user } = useAuth();
  const [a, setA] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  // Coming from the builder's "Save & send": ?sent=1 (emailed) or ?sent=0 (email failed)
  const [toast, setToast] = useState(() => {
    const sent = params.get('sent');
    if (sent === null) return null;
    return sent === '1'
      ? { type: 'success', message: 'Sent! The client has been emailed a secure signing link.' }
      : { type: 'error', message: 'Marked as sent, but the email could not be delivered. Share the portal link manually.' };
  });
  const [modal, setModal] = useState(null); // 'countersign' | 'cancel' | 'delete'
  const [sign, setSign] = useState({ name: '', designation: '' });
  const [reason, setReason] = useState('');
  const padRef = useRef(null);

  const load = useCallback(
    () =>
      api
        .get(`/agreements/${id}`)
        .then((res) => {
          setA(res.data);
          setSign((s) => ({
            name: s.name || res.data.agencyDetails?.signatory || user?.name || '',
            designation: s.designation || res.data.agencyDetails?.signatoryDesignation || '',
          }));
        })
        .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load agreement') }))
        .finally(() => setLoading(false)),
    [id, user?.name]
  );

  useEffect(() => {
    if (id) load();
  }, [id, load]);

  useEffect(() => {
    if (params.get('sent') !== null) router.replace(`/admin/agreements/view?id=${id}`);
  }, [params, id, router]);

  const act = async (fn, success) => {
    setBusy(true);
    try {
      const res = await fn();
      const next = res?.data?.agreement || res?.data;
      if (next?._id && next._id !== id) {
        router.push(`/admin/agreements/edit?id=${next._id}`);
        return;
      }
      setModal(null);
      setToast({ type: 'success', message: typeof success === 'function' ? success(res) : success });
      await load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const countersign = () => {
    if (!sign.name.trim()) return setToast({ type: 'error', message: 'Enter the signatory name' });
    if (padRef.current?.isEmpty()) return setToast({ type: 'error', message: 'Please draw your signature' });
    act(
      () => api.post(`/agreements/${id}/countersign`, { ...sign, signature: padRef.current.toDataURL() }),
      (res) => (res.data.emailed ? 'Countersigned. Agreement is active and the client was notified.' : 'Countersigned. Agreement is now active.')
    );
  };

  const raiseInvoice = async (milestoneId) => {
    setBusy(true);
    try {
      const res = await api.post(`/invoices/from-agreement/${id}/${milestoneId}`, { send: true });
      router.push(`/admin/invoices/view?id=${res.data._id}`);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/agreements/${id}`);
      router.push('/admin/agreements');
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
      setBusy(false);
    }
  };

  const copyLink = async () => {
    const url = `${window.location.origin}/dashboard/agreements/view?id=${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast({ type: 'success', message: 'Client link copied. Share it on WhatsApp if needed.' });
    } catch {
      setToast({ type: 'error', message: url });
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner /></div>;
  if (!a)
    return (
      <div className="text-center py-24">
        <p className="text-lg">Agreement not found</p>
        <Link href="/admin/agreements" className="text-indigo-400 text-sm">← Back to agreements</Link>
      </div>
    );

  const s = a.status;
  const legacySigned = s === 'signed' && !a.clientSignature;
  const paid = (a.paymentSchedule || []).filter((m) => m.status === 'paid').reduce((x, m) => x + m.amount, 0);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="no-print flex flex-wrap items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <Link href="/admin/agreements" className={btn.ghost}>← Agreements</Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2 truncate">{a.title}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-400">
            <StatusBadge status={s} />
            <span className="font-mono text-xs">{a.number || 'Legacy agreement'}</span>
            <span>·</span>
            <span>{a.clientDetails?.name || a.clientId?.name}</span>
            {a.total > 0 && (<><span>·</span><span className="text-white font-medium">{formatINR(a.total)}</span></>)}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className={btn.secondary}>⤓ Print / PDF</button>
          {EDITABLE_STATUSES.includes(s) && <Link href={`/admin/agreements/edit?id=${id}`} className={btn.secondary}>Edit</Link>}
          {(EDITABLE_STATUSES.includes(s) || AWAITING_CLIENT.includes(s) || s === 'expired') && (
            <button disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/send`), (r) => (r.data.emailed ? 'Sent to client by email' : 'Marked as sent (email not delivered; share the link manually)'))} className={btn.primary}>
              {s === 'draft' ? 'Send to client' : 'Re-send'}
            </button>
          )}
          {s === 'signed' && !legacySigned && <button onClick={() => setModal('countersign')} className={btn.success}>Countersign & activate</button>}
          {(s === 'active' || legacySigned) && (
            <button disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/complete`), 'Marked as completed')} className={btn.success}>Mark completed</button>
          )}
        </div>
      </div>

      {/* Alerts */}
      <div className="no-print space-y-3 mb-6">
        {s === 'changes_requested' && a.changeRequest && (
          <Alert tone="amber" title="Client requested changes">
            <p className="whitespace-pre-line">{a.changeRequest}</p>
            <Link href={`/admin/agreements/edit?id=${id}`} className="inline-block mt-3 text-amber-200 underline">Edit & re-send →</Link>
          </Alert>
        )}
        {s === 'declined' && <Alert tone="red" title="Declined by client">{a.declineReason || 'No reason given.'} Tip: call the client within 24 hours. Many declines are about price or timeline and can be saved.</Alert>}
        {s === 'signed' && !legacySigned && <Alert tone="teal" title="Client has signed">Countersign now to activate the agreement and kick off the project.</Alert>}
        {s === 'expired' && <Alert tone="amber" title="Offer expired">The client didn&apos;t sign before {formatDate(a.validUntil)}. Re-send to extend it by 14 days, or recall to draft and update it.</Alert>}
        {a.integrity === 'mismatch' && <Alert tone="red" title="Integrity check failed">The content no longer matches what the client signed. Do not rely on this copy.</Alert>}
      </div>

      <div className="grid xl:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="print-area min-w-0">
          <AgreementDocument agreement={a} />
        </div>

        <aside className="no-print space-y-4 xl:sticky xl:top-4">
          {/* Key facts */}
          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Overview</p>
            <dl className="space-y-2 text-sm">
              <Fact k="Status" v={STATUS_META[s]?.hint} />
              <Fact k="Value" v={formatINR(a.total)} />
              {paid > 0 && <Fact k="Received" v={formatINR(paid)} />}
              <Fact k="Valid until" v={formatDate(a.validUntil)} />
              <Fact k="Project" v={a.projectId?.title || '—'} />
              <Fact k="Client email" v={a.clientDetails?.email || a.clientId?.email} />
              <Fact
                k="Integrity"
                v={a.integrity === 'verified' ? <span className="text-emerald-400">✓ Verified</span> : a.integrity === 'mismatch' ? <span className="text-red-400">✕ Mismatch</span> : <span className="text-gray-500">Not signed yet</span>}
              />
            </dl>
          </div>

          {/* Billing */}
          {a.paymentSchedule?.length > 0 && a.total > 0 && (
            <div className={`${card} p-5`}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs uppercase tracking-wider text-gray-400">Billing</p>
                <p className="text-xs text-gray-500">{formatINR(paid)} / {formatINR(a.total)}</p>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 mb-4 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400" style={{ width: `${Math.min(100, (paid / a.total) * 100)}%` }} />
              </div>
              <ul className="space-y-2.5">
                {a.paymentSchedule.map((m) => (
                  <li key={m._id} className="flex items-center justify-between gap-2 text-sm">
                    <div className="min-w-0">
                      <p className="text-gray-200 truncate">{m.label} <span className="text-gray-500 text-xs">{m.percent}%</span></p>
                      <p className="text-xs text-gray-500">{formatINR(m.amount)}</p>
                    </div>
                    {m.status === 'paid' ? (
                      <Link href={`/admin/invoices/view?id=${m.invoiceId}`} className="text-xs text-emerald-400 shrink-0">✓ Paid</Link>
                    ) : m.status === 'invoiced' && m.invoiceId ? (
                      <Link href={`/admin/invoices/view?id=${m.invoiceId}`} className="text-xs text-blue-300 shrink-0">Invoiced →</Link>
                    ) : LOCKED_STATUSES.includes(s) && m._id ? (
                      <button disabled={busy} onClick={() => raiseInvoice(m._id)} className="text-xs px-2.5 py-1 rounded-lg border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 shrink-0">Raise invoice</button>
                    ) : (
                      <span className="text-xs text-gray-600 shrink-0">After signing</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* More actions */}
          <div className={`${card} p-3 grid gap-1`}>
            {AWAITING_CLIENT.includes(s) && <MenuBtn onClick={copyLink}>🔗 Copy client signing link</MenuBtn>}
            {[...AWAITING_CLIENT, 'changes_requested', 'expired', 'declined'].includes(s) && (
              <MenuBtn disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/recall`), 'Recalled to draft. You can edit it now.')}>↩ Recall to draft</MenuBtn>
            )}
            {LOCKED_STATUSES.includes(s) && (
              <MenuBtn disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/amend`))}>📝 Create amendment (new version)</MenuBtn>
            )}
            <MenuBtn disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/duplicate`))}>⧉ Duplicate as new draft</MenuBtn>
            {!['completed', 'cancelled'].includes(s) && <MenuBtn danger onClick={() => setModal('cancel')}>⊘ {LOCKED_STATUSES.includes(s) ? 'Terminate / cancel' : 'Cancel agreement'}</MenuBtn>}
            {!a.clientSignature && !LOCKED_STATUSES.includes(s) && !AWAITING_CLIENT.includes(s) && <MenuBtn danger onClick={() => setModal('delete')}>🗑 Delete</MenuBtn>}
          </div>

          {/* Versions */}
          {a.versions?.length > 1 && (
            <div className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Versions</p>
              <ul className="space-y-1.5 text-sm">
                {a.versions.map((v) => (
                  <li key={v._id}>
                    <Link href={`/admin/agreements/view?id=${v._id}`} className={`flex justify-between gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5 ${v._id === a._id ? 'text-indigo-300' : 'text-gray-300'}`}>
                      <span>v{v.version} <span className="font-mono text-xs text-gray-500">{v.number}</span></span>
                      <span className="text-xs text-gray-500">{STATUS_META[v.status]?.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Audit trail */}
          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400 mb-4">Activity</p>
            {a.events?.length ? (
              <ol className="relative border-l border-white/10 ml-1.5 space-y-4">
                {[...a.events].reverse().map((e, i) => (
                  <li key={i} className="pl-4 relative">
                    <span className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full ${e.actor === 'client' ? 'bg-indigo-400' : e.actor === 'admin' ? 'bg-purple-400' : 'bg-gray-500'}`} />
                    <p className="text-sm text-gray-200">{EVENT_LABELS[e.type] || e.type}</p>
                    <p className="text-[11px] text-gray-500">
                      {formatDate(e.at, true)}
                      {e.byName ? ` · ${e.byName}` : ''}
                      {e.ip ? ` · ${e.ip}` : ''}
                    </p>
                    {e.note && <p className="text-xs text-gray-400 mt-1 line-clamp-3">{e.note}</p>}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-gray-500">No activity recorded (legacy agreement).</p>
            )}
          </div>

          {a.internalNotes && (
            <div className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">Internal notes</p>
              <p className="text-sm text-gray-300 whitespace-pre-line">{a.internalNotes}</p>
            </div>
          )}
        </aside>
      </div>

      {/* Countersign */}
      <Modal open={modal === 'countersign'} onClose={() => setModal(null)} title="Countersign agreement">
        <p className="text-sm text-gray-400 mb-5">
          Signing as <span className="text-white">{a.agencyDetails?.name}</span> activates this agreement worth{' '}
          <span className="text-white">{formatINR(a.total)}</span> and emails the client a confirmation.
        </p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Signatory name"><input className={input} value={sign.name} onChange={(e) => setSign({ ...sign, name: e.target.value })} /></Field>
          <Field label="Designation"><input className={input} value={sign.designation} onChange={(e) => setSign({ ...sign, designation: e.target.value })} /></Field>
        </div>
        <SignaturePad ref={padRef} />
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={countersign} className={btn.success}>{busy ? 'Signing…' : 'Sign & activate'}</button>
        </div>
      </Modal>

      {/* Cancel */}
      <Modal open={modal === 'cancel'} onClose={() => setModal(null)} title="Cancel agreement">
        <p className="text-sm text-gray-400 mb-4">The record is kept for your files. The client can no longer sign it.</p>
        <Field label="Reason (internal record)">
          <textarea rows={3} className={input} value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className={btn.secondary}>Keep it</button>
          <button disabled={busy} onClick={() => act(() => api.post(`/agreements/${id}/cancel`, { reason }), 'Agreement cancelled')} className={btn.danger}>Cancel agreement</button>
        </div>
      </Modal>

      {/* Delete */}
      <Modal open={modal === 'delete'} onClose={() => setModal(null)} title="Delete agreement?">
        <p className="text-sm text-gray-400">This permanently deletes <span className="text-white">{a.number || a.title}</span>. This cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={remove} className={btn.danger}>Delete permanently</button>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function Fact({ k, v }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-gray-500 shrink-0">{k}</dt>
      <dd className="text-gray-200 text-right truncate">{v || '—'}</dd>
    </div>
  );
}

function MenuBtn({ children, onClick, danger, disabled }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`text-left px-3 py-2 rounded-lg text-sm transition-colors disabled:opacity-50 ${danger ? 'text-red-300 hover:bg-red-500/10' : 'text-gray-300 hover:bg-white/5 hover:text-white'}`}
    >
      {children}
    </button>
  );
}

function Alert({ tone, title, children }) {
  const tones = {
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-100/90 [&_p.t]:text-amber-300',
    red: 'border-red-500/30 bg-red-500/10 text-red-100/90 [&_p.t]:text-red-300',
    teal: 'border-teal-500/30 bg-teal-500/10 text-teal-100/90 [&_p.t]:text-teal-300',
  };
  return (
    <div className={`rounded-2xl border p-4 text-sm ${tones[tone]}`}>
      <p className="t font-semibold mb-1">{title}</p>
      <div>{children}</div>
    </div>
  );
}

export default function AdminAgreementViewPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Spinner /></div>}>
      <AgreementAdminView />
    </Suspense>
  );
}
