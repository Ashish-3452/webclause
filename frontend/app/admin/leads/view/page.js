'use client';

import { Suspense, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../../../../utils/api';
import { btn, input, card, Field, Modal, Spinner, Toast } from '../../../../components/agreements/ui';
import StatusBadge from '../../../../components/agreements/StatusBadge';
import { formatINR, formatDate, toDateInput, apiError } from '../../../../lib/agreements';
import {
  LEAD_STATUS, OPEN_LEAD_STATUSES, SOURCE_LABELS, ACTIVITY_META, LOST_REASONS, followUpLabel, timeAgo, waLink, daysFromNow,
} from '../../../../lib/leads';

const PIPELINE = ['new', 'contacted', 'qualified', 'proposal'];
const LOG_TYPES = ['call', 'whatsapp', 'email', 'meeting', 'note'];
const FOLLOW_CHIPS = [['Tomorrow', 1], ['In 3 days', 3], ['In a week', 7], ['In 2 weeks', 14]];

const waTemplates = (lead) => {
  const n = lead.name ? ` ${lead.name.split(' ')[0]}` : '';
  return [
    ['First reply', `Hi${n}, this is WebClause. Thank you for your enquiry${lead.service ? ` about ${lead.service}` : ''}! When is a good time for a quick call to understand your requirements?`],
    ['Follow-up', `Hi${n}, just following up on your website enquiry with WebClause. Do you have any questions I can help with?`],
    ['Proposal sent', `Hi${n}, I have sent the proposal and agreement to your email. You can review and sign it online in your WebClause portal. Happy to walk you through it on a call.`],
  ];
};

function LeadView() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [now] = useState(() => Date.now());

  const [logType, setLogType] = useState('call');
  const [logText, setLogText] = useState('');
  const [logFollow, setLogFollow] = useState(null); // undefined = unchanged
  const [form, setForm] = useState(null);
  const [modal, setModal] = useState(null); // 'lost' | 'delete' | 'convert'
  const [lostReason, setLostReason] = useState('');

  const apply = useCallback((d) => {
    setLead(d);
    setForm({
      name: d.name || '', email: d.email || '', phone: d.phone || '', company: d.company || '', city: d.city || '',
      service: d.service || '', budget: d.budget || '', value: d.value || '', source: d.source,
    });
  }, []);

  const load = useCallback(
    () =>
      api
        .get(`/leads/${id}`)
        .then((res) => apply(res.data))
        .catch(() => setLead(null))
        .finally(() => setLoading(false)),
    [id, apply]
  );
  useEffect(() => {
    if (id) load();
  }, [id, load]);

  const run = async (fn, success) => {
    setBusy(true);
    try {
      await fn();
      if (success) setToast({ type: 'success', message: success });
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const update = (patch, success) => run(async () => {
    await api.put(`/leads/${id}`, patch);
    await load(); // reload so populated fields (client, agreement) stay intact
  }, success);

  const addActivity = () =>
    run(async () => {
      const body = { type: logType, text: logText };
      if (logFollow !== null) body.followUpAt = logFollow || null;
      await api.post(`/leads/${id}/activity`, body);
      await load();
      setLogText('');
      setLogFollow(null);
    }, 'Saved');

  const removeActivity = (aid) => run(async () => {
    await api.delete(`/leads/${id}/activity/${aid}`);
    await load();
  });

  const convert = () =>
    run(async () => {
      const res = await api.post(`/leads/${id}/convert`);
      await load();
      setModal(null);
      setToast({ type: 'success', message: res.data.created ? 'Client account created and invite emailed' : 'Linked to the existing client account' });
    });

  if (loading) return <div className="flex justify-center py-32"><Spinner /></div>;
  if (!lead)
    return (
      <div className="text-center py-24">
        <p className="text-gray-300">Lead not found</p>
        <Link href="/admin/leads" className="text-indigo-400 text-sm">← Back to leads</Link>
      </div>
    );

  const stage = lead.status;
  const isOpen = OPEN_LEAD_STATUSES.includes(stage);
  const follow = isOpen ? followUpLabel(lead.followUpAt, new Date(now)) : null;
  const activity = [...(lead.activity || [])].reverse();
  const formDirty = form && ['name', 'email', 'phone', 'company', 'city', 'service', 'budget', 'source'].some((k) => (form[k] || '') !== (lead[k] || '')) || Number(form?.value || 0) !== Number(lead.value || 0);
  const client = lead.clientId;

  return (
    <div className="max-w-7xl mx-auto">
      <Link href="/admin/leads" className={btn.ghost}>← All leads</Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mt-2 mb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight truncate">{lead.name || lead.email || lead.phone}</h1>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${LEAD_STATUS[stage]?.cls}`}>{LEAD_STATUS[stage]?.label}</span>
            {lead.submissions > 1 && <span className="px-2 py-0.5 rounded-full text-xs bg-orange-500/15 text-orange-300">🔥 Enquired {lead.submissions} times</span>}
          </div>
          <p className="text-sm text-gray-400 mt-1.5">
            {SOURCE_LABELS[lead.source] || lead.source} · {formatDate(lead.createdAt)} ({timeAgo(lead.createdAt, now)})
            {lead.company && <> · {lead.company}</>}
            {lead.city && <> · {lead.city}</>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {lead.phone && <a href={`tel:${lead.phone}`} className={btn.secondary}>📞 Call</a>}
          {lead.phone && <a href={waLink(lead.phone, waTemplates(lead)[0][1])} target="_blank" rel="noopener noreferrer" className={btn.secondary}>💬 WhatsApp</a>}
          {lead.email && <a href={`mailto:${lead.email}?subject=${encodeURIComponent('Your website enquiry: WebClause')}`} className={btn.secondary}>✉️ Email</a>}
        </div>
      </div>

      {/* Pipeline */}
      <div className={`${card} p-2 mb-6 flex flex-wrap items-center gap-2`}>
        <div className="flex flex-1 min-w-0 overflow-x-auto">
          {PIPELINE.map((s, i) => {
            const reached = isOpen ? PIPELINE.indexOf(stage) >= i : stage === 'won';
            return (
              <button
                key={s}
                disabled={busy || stage === s}
                onClick={() => update({ status: s })}
                className={`flex-1 min-w-[110px] px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors first:rounded-l-xl last:rounded-r-xl border-r border-gray-900 last:border-0 ${
                  stage === s ? 'bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white' : reached ? 'bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25' : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {LEAD_STATUS[s].label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button disabled={busy || stage === 'won'} onClick={() => update({ status: 'won' }, 'Marked as won 🎉')} className={stage === 'won' ? `${btn.success} opacity-100` : btn.secondary}>🏆 Won</button>
          <button disabled={busy || stage === 'lost'} onClick={() => { setLostReason(''); setModal('lost'); }} className={stage === 'lost' ? btn.danger : btn.secondary}>Lost</button>
        </div>
      </div>
      {stage === 'lost' && lead.lostReason && <p className="-mt-4 mb-6 text-sm text-red-300/80">Lost reason: {lead.lostReason}</p>}

      <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* LEFT: activity */}
        <div className="space-y-6 min-w-0">
          {lead.details && (
            <section className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Their message</p>
              <p className="text-sm text-gray-200 whitespace-pre-line">{lead.details}</p>
              {(lead.budget || lead.pageUrl) && (
                <p className="text-xs text-gray-500 mt-3">
                  {lead.budget && <>Budget: <span className="text-gray-300">{lead.budget}</span></>}
                  {lead.budget && lead.pageUrl && ' · '}
                  {lead.pageUrl && <>From page: <span className="font-mono">{lead.pageUrl}</span></>}
                </p>
              )}
            </section>
          )}

          <section className={`${card} p-5`}>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {LOG_TYPES.map((t) => (
                <button key={t} onClick={() => setLogType(t)} className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${logType === t ? 'border-indigo-400/60 bg-indigo-500/15 text-indigo-100' : 'border-white/10 text-gray-400 hover:text-white'}`}>
                  {ACTIVITY_META[t].icon} {ACTIVITY_META[t].label}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              className={input}
              value={logText}
              onChange={(e) => setLogText(e.target.value)}
              placeholder={logType === 'note' ? 'Add a note…' : `What happened on this ${ACTIVITY_META[logType].label.toLowerCase()}?`}
            />
            {isOpen && (
              <div className="flex flex-wrap items-center gap-1.5 mt-3 text-xs">
                <span className="text-gray-500 mr-1">Next follow-up:</span>
                {FOLLOW_CHIPS.map(([label, d]) => {
                  const v = daysFromNow(d);
                  return (
                    <button key={label} onClick={() => setLogFollow(logFollow === v ? null : v)} className={`px-2.5 py-1 rounded-full border ${logFollow === v ? 'border-amber-400/60 bg-amber-500/15 text-amber-100' : 'border-white/10 text-gray-400 hover:text-white'}`}>{label}</button>
                  );
                })}
                <button onClick={() => setLogFollow(logFollow === '' ? null : '')} className={`px-2.5 py-1 rounded-full border ${logFollow === '' ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>None</button>
              </div>
            )}
            <div className="flex justify-end mt-3">
              <button disabled={busy || !logText.trim()} onClick={addActivity} className={btn.primary}>Save {ACTIVITY_META[logType].label.toLowerCase()}</button>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-semibold text-gray-300 mb-3">Activity</h2>
            <ol className="relative border-l border-white/10 ml-2 space-y-4">
              {activity.map((a) => {
                const system = ['status', 'system'].includes(a.type);
                return (
                  <li key={a._id} className="ml-5 group">
                    <span className={`absolute -left-[9px] flex w-[18px] h-[18px] items-center justify-center rounded-full text-[10px] ${system ? 'bg-white/10 text-gray-400' : 'bg-indigo-500/20'}`}>{ACTIVITY_META[a.type]?.icon}</span>
                    <div className={system ? 'text-xs text-gray-500' : `${card} px-4 py-3`}>
                      {!system && <p className="text-[11px] text-gray-500 mb-1">{ACTIVITY_META[a.type]?.label}{a.by && ` · ${a.by}`}</p>}
                      <p className={system ? '' : 'text-sm text-gray-200 whitespace-pre-line'}>{a.text}</p>
                      <p className="text-[11px] text-gray-600 mt-1 flex items-center gap-3">
                        {new Date(a.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
                        {system && a.by && <span>· {a.by}</span>}
                        {!system && (
                          <button onClick={() => removeActivity(a._id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400">Delete</button>
                        )}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* RIGHT: details */}
        <aside className="space-y-4 lg:sticky lg:top-4">
          {isOpen && (
            <div className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-500">Next follow-up</p>
              <div className="flex items-center gap-3 mt-2">
                <input type="date" className={input} value={toDateInput(lead.followUpAt)} onChange={(e) => update({ followUpAt: e.target.value || null })} />
                {follow && <span className={`text-xs shrink-0 ${follow.tone}`}>{follow.text}</span>}
              </div>
              {lead.phone && (
                <div className="mt-4 space-y-1.5">
                  <p className="text-[11px] text-gray-500">WhatsApp templates</p>
                  {waTemplates(lead).map(([label, text]) => (
                    <a key={label} href={waLink(lead.phone, text)} target="_blank" rel="noopener noreferrer" className="block rounded-lg px-3 py-2 text-xs text-gray-300 bg-white/5 hover:bg-white/10">💬 {label}</a>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Client & agreement */}
          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-500 mb-3">Client & agreement</p>
            {client ? (
              <>
                <p className="text-sm">✓ Client account: <span className="text-white">{client.name}</span></p>
                <p className="text-xs text-gray-500">{client.email}</p>
                {lead.agreementId ? (
                  <Link href={`/admin/agreements/view?id=${lead.agreementId._id}`} className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2.5 hover:bg-white/10">
                    <span className="text-sm truncate">📄 {lead.agreementId.number}</span>
                    <StatusBadge status={lead.agreementId.status} />
                  </Link>
                ) : (
                  <Link href={`/admin/agreements/edit?clientId=${client._id}`} className={`${btn.primary} w-full mt-4`}>Create agreement →</Link>
                )}
              </>
            ) : (
              <>
                <p className="text-sm text-gray-400">
                  {lead.existingUser ? (
                    <>This email already has a client account (<span className="text-gray-200">{lead.existingUser.name}</span>). Link it to send an agreement.</>
                  ) : (
                    'Ready to send a proposal? Create their Client Portal account. They get an email to set a password, then you can send the agreement for e-signing.'
                  )}
                </p>
                <button disabled={busy || !lead.email} onClick={() => setModal('convert')} className={`${btn.primary} w-full mt-4`}>
                  {lead.existingUser ? 'Link client account' : 'Create client account'}
                </button>
                {!lead.email && <p className="text-[11px] text-amber-300 mt-2">Add an email address first.</p>}
              </>
            )}
          </div>

          {/* Details form */}
          {form && (
            <div className={`${card} p-5 space-y-3`}>
              <p className="text-xs uppercase tracking-wider text-gray-500">Details</p>
              <Field label="Expected deal value (₹)"><input type="number" min="0" className={input} value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} /></Field>
              <Field label="Interested in"><input className={input} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Name"><input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                <Field label="Phone"><input className={input} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
              </div>
              <Field label="Email"><input type="email" className={input} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Business"><input className={input} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></Field>
                <Field label="City"><input className={input} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Budget"><input className={input} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></Field>
                <Field label="Source">
                  <select className={input} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                    {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </Field>
              </div>
              {formDirty && (
                <button disabled={busy} onClick={() => update(form, 'Details saved')} className={`${btn.primary} w-full`}>Save details</button>
              )}
            </div>
          )}

          {lead.otherLeads?.length > 0 && (
            <div className={`${card} p-5`}>
              <p className="text-xs uppercase tracking-wider text-gray-500 mb-2">Earlier enquiries</p>
              {lead.otherLeads.map((o) => (
                <Link key={o._id} href={`/admin/leads/view?id=${o._id}`} className="block py-1.5 text-xs text-gray-400 hover:text-white">
                  {formatDate(o.createdAt)} · {LEAD_STATUS[o.status]?.label || o.status} · {SOURCE_LABELS[o.source] || o.source}
                </Link>
              ))}
            </div>
          )}

          <button onClick={() => setModal('delete')} className="text-xs text-gray-500 hover:text-red-400 px-1">Delete lead</button>
        </aside>
      </div>

      <Modal open={modal === 'lost'} onClose={() => setModal(null)} title="Why was this lead lost?">
        <div className="flex flex-wrap gap-2 mb-4">
          {LOST_REASONS.map((r) => (
            <button key={r} onClick={() => setLostReason(r)} className={`px-3 py-1.5 rounded-full text-xs border ${lostReason === r ? 'border-red-400/60 bg-red-500/15 text-red-200' : 'border-white/10 text-gray-400 hover:text-white'}`}>{r}</button>
          ))}
        </div>
        <input className={input} value={lostReason} onChange={(e) => setLostReason(e.target.value)} placeholder="Or type a reason" />
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={() => { setModal(null); update({ status: 'lost', lostReason: lostReason || 'Not specified' }); }} className={btn.danger}>Mark as lost</button>
        </div>
      </Modal>

      <Modal open={modal === 'convert'} onClose={() => setModal(null)} title={lead.existingUser ? 'Link client account' : 'Create client account'}>
        {lead.existingUser ? (
          <p className="text-sm text-gray-300">This lead will be linked to <b>{lead.existingUser.name}</b> ({lead.email}). Their agreements will update this lead automatically.</p>
        ) : (
          <div className="text-sm text-gray-300 space-y-2">
            <p>A Client Portal account will be created for <b>{lead.name || lead.email}</b> and an email sent to <b>{lead.email}</b> with a link to set their password (valid 7 days).</p>
            <p className="text-gray-500">When they sign the agreement, this lead is marked <b>Won</b> automatically.</p>
          </div>
        )}
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={convert} className={btn.primary}>{busy ? 'Working…' : 'Confirm'}</button>
        </div>
      </Modal>

      <Modal open={modal === 'delete'} onClose={() => setModal(null)} title="Delete this lead?">
        <p className="text-sm text-gray-300">The lead and its full activity history will be deleted permanently. To keep it for reports, mark it as Lost instead.</p>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button disabled={busy} onClick={() => run(async () => { await api.delete(`/leads/${id}`); router.push('/admin/leads'); })} className={btn.danger}>Delete</button>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function LeadViewPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Spinner /></div>}>
      <LeadView />
    </Suspense>
  );
}
