'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../../../utils/api';
import { btn, input, card, Field, Modal, Spinner, Toast } from '../../../components/agreements/ui';
import { formatINR, apiError } from '../../../lib/agreements';
import {
  LEAD_STATUS, LEAD_STATUSES, SOURCE_LABELS, LOST_REASONS, stageOf, followUpLabel, isFollowUpDue, timeAgo, waLink,
} from '../../../lib/leads';

const EMPTY_LEAD = { name: '', phone: '', email: '', company: '', source: 'whatsapp', service: '', value: '', note: '' };
const MANUAL_SOURCES = ['whatsapp', 'phone', 'instagram', 'facebook', 'google', 'referral', 'direct', 'other'];

export default function AdminLeads() {
  const router = useRouter();
  const [data, setData] = useState({ leads: [], stats: null });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('board');
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');
  const [onlyDue, setOnlyDue] = useState(false);
  const [toast, setToast] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newLead, setNewLead] = useState(EMPTY_LEAD);
  const [saving, setSaving] = useState(false);
  const [lostFor, setLostFor] = useState(null); // lead being marked lost
  const [lostReason, setLostReason] = useState('');
  const [dragOver, setDragOver] = useState(null);
  const [now] = useState(() => Date.now());

  const load = useCallback(
    () =>
      api
        .get('/leads')
        .then((res) => setData(res.data))
        .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load leads') }))
        .finally(() => setLoading(false)),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  const leads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.leads.filter((l) => {
      if (source && l.source !== source) return false;
      if (onlyDue && !isFollowUpDue(l, new Date(now))) return false;
      if (!q) return true;
      return [l.name, l.email, l.phone, l.company, l.service].filter(Boolean).some((v) => v.toLowerCase().includes(q));
    });
  }, [data.leads, search, source, onlyDue, now]);

  const byStage = useMemo(() => {
    const m = Object.fromEntries(LEAD_STATUSES.map((s) => [s, []]));
    leads.forEach((l) => m[stageOf(l)]?.push(l));
    // Hot first: due follow-ups, then newest
    Object.values(m).forEach((arr) =>
      arr.sort((a, b) => (isFollowUpDue(b, new Date(now)) - isFollowUpDue(a, new Date(now))) || new Date(b.createdAt) - new Date(a.createdAt))
    );
    return m;
  }, [leads, now]);

  const move = async (lead, status, reason) => {
    if (stageOf(lead) === status) return;
    if (status === 'lost' && reason === undefined) {
      setLostReason('');
      setLostFor(lead);
      return;
    }
    // optimistic update
    setData((d) => ({ ...d, leads: d.leads.map((l) => (l._id === lead._id ? { ...l, status } : l)) }));
    try {
      await api.put(`/leads/${lead._id}`, { status, ...(reason ? { lostReason: reason } : {}) });
      load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
      load();
    }
  };

  const createLead = async () => {
    if (!newLead.phone.trim() && !newLead.email.trim()) return setToast({ type: 'error', message: 'Enter a phone number or email' });
    setSaving(true);
    try {
      const res = await api.post('/leads/manual', newLead);
      router.push(`/admin/leads/view?id=${res.data._id}`);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
      setSaving(false);
    }
  };

  const s = data.stats;
  const cards = s
    ? [
        { label: 'Follow-ups due', value: s.followUpsDue, sub: s.followUpsDue ? 'Call them today' : 'All caught up ✓', accent: 'from-red-400 to-orange-500', onClick: () => setOnlyDue(true) },
        { label: 'Open pipeline', value: formatINR(s.pipelineValue), sub: `${(s.counts.new || 0) + (s.counts.contacted || 0) + (s.counts.qualified || 0) + (s.counts.proposal || 0)} open lead(s)`, accent: 'from-[#1d7bff] to-[#7b2ff7]' },
        { label: 'Won this month', value: formatINR(s.wonThisMonth.value), sub: `${s.wonThisMonth.count} deal(s) · ${s.newThisMonth} new lead(s)`, accent: 'from-emerald-400 to-teal-500' },
        { label: 'Win rate', value: s.conversionRate === null ? '–' : `${s.conversionRate}%`, sub: `${s.counts.won} won · ${s.counts.lost} lost`, accent: 'from-violet-400 to-fuchsia-500' },
      ]
    : [];

  return (
    <div className="max-w-[1600px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads CRM</h1>
          <p className="text-gray-400 text-sm mt-1">Every enquiry from your website, WhatsApp and calls, from first contact to signed deal.</p>
        </div>
        <button onClick={() => { setNewLead(EMPTY_LEAD); setAdding(true); }} className={btn.primary}>+ Add lead</button>
      </div>

      {s && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          {cards.map((c) => (
            <button key={c.label} disabled={!c.onClick} onClick={c.onClick} className={`${card} relative overflow-hidden p-5 text-left transition-all enabled:hover:border-white/20 enabled:hover:-translate-y-0.5 disabled:cursor-default`}>
              <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${c.accent}`} />
              <p className="text-xs uppercase tracking-wider text-gray-400">{c.label}</p>
              <p className="text-2xl font-bold mt-2 tabular-nums">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.sub}</p>
            </button>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <input className={`${input} max-w-xs`} placeholder="Search name, phone, email…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={`${input} max-w-[13rem]`} value={source} onChange={(e) => setSource(e.target.value)}>
          <option value="">All sources</option>
          {Object.entries(SOURCE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button onClick={() => setOnlyDue((v) => !v)} className={`px-3 py-2 rounded-xl text-sm border transition-colors ${onlyDue ? 'border-red-500/50 bg-red-500/15 text-red-200' : 'border-white/10 text-gray-400 hover:text-white'}`}>
          ⏰ Follow-ups due{onlyDue ? ' ✕' : ''}
        </button>
        <div className="ml-auto flex rounded-xl border border-white/10 p-0.5">
          {['board', 'list'].map((v) => (
            <button key={v} onClick={() => setView(v)} className={`px-3 py-1.5 rounded-lg text-sm capitalize ${view === v ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white'}`}>{v}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : data.leads.length === 0 ? (
        <div className={`${card} p-12 text-center`}>
          <p className="text-4xl mb-3">📥</p>
          <p className="text-gray-300">No leads yet.</p>
          <p className="text-sm text-gray-500 mt-1">Leads from your contact form and exit popup appear here automatically. Add WhatsApp and phone enquiries with “Add lead”.</p>
        </div>
      ) : view === 'board' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 snap-x">
          {LEAD_STATUSES.map((st) => {
            const col = byStage[st];
            const value = col.reduce((sum, l) => sum + (l.value || 0), 0);
            return (
              <div
                key={st}
                onDragOver={(e) => { e.preventDefault(); setDragOver(st); }}
                onDragLeave={() => setDragOver((d) => (d === st ? null : d))}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(null);
                  const lead = data.leads.find((l) => l._id === e.dataTransfer.getData('text/plain'));
                  if (lead) move(lead, st);
                }}
                className={`snap-start shrink-0 w-[280px] rounded-2xl border p-3 transition-colors ${dragOver === st ? 'border-indigo-400/60 bg-indigo-500/5' : 'border-white/10 bg-white/[0.02]'}`}
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${LEAD_STATUS[st].dot}`} />
                    <span className="text-sm font-semibold">{LEAD_STATUS[st].label}</span>
                    <span className="text-xs text-gray-500">{col.length}</span>
                  </div>
                  {value > 0 && <span className="text-[11px] text-gray-500 tabular-nums">{formatINR(value)}</span>}
                </div>
                <div className="space-y-2 min-h-[120px]">
                  {col.map((l) => <LeadCard key={l._id} lead={l} now={now} />)}
                  {col.length === 0 && <p className="text-xs text-gray-600 text-center py-8">Drop a lead here</p>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-gray-500 border-b border-white/10">
                <th className="px-4 py-3 font-medium">Lead</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Source</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">Follow-up</th>
                <th className="px-4 py-3 font-medium">Stage</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => {
                const f = followUpLabel(l.followUpAt, new Date(now));
                return (
                  <tr key={l._id} onClick={() => router.push(`/admin/leads/view?id=${l._id}`)} className="border-b border-white/5 hover:bg-white/[0.03] cursor-pointer">
                    <td className="px-4 py-3">
                      <p className="font-medium">{l.name || l.email || l.phone}</p>
                      <p className="text-xs text-gray-500">{l.service || l.company || timeAgo(l.createdAt, now)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      <p>{l.phone || '-'}</p>
                      <p className="truncate max-w-[200px]">{l.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">{SOURCE_LABELS[l.source] || l.source}</td>
                    <td className="px-4 py-3 tabular-nums">{l.value ? formatINR(l.value) : <span className="text-gray-600">-</span>}</td>
                    <td className={`px-4 py-3 text-xs ${f && ['new', 'contacted', 'qualified', 'proposal'].includes(stageOf(l)) ? f.tone : 'text-gray-600'}`}>{f && ['new', 'contacted', 'qualified', 'proposal'].includes(stageOf(l)) ? f.text : '-'}</td>
                    <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                      <select value={stageOf(l)} onChange={(e) => move(l, e.target.value)} className={`rounded-lg border px-2 py-1 text-xs bg-transparent ${LEAD_STATUS[stageOf(l)]?.cls}`}>
                        {LEAD_STATUSES.map((st) => <option key={st} value={st} className="bg-[#0a0b12] text-white">{LEAD_STATUS[st].label}</option>)}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {leads.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-500">No leads match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add lead */}
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a lead">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Name"><input autoFocus className={input} value={newLead.name} onChange={(e) => setNewLead({ ...newLead, name: e.target.value })} /></Field>
          <Field label="Phone / WhatsApp"><input className={input} value={newLead.phone} onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })} placeholder="98765 43210" /></Field>
          <Field label="Email"><input type="email" className={input} value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} /></Field>
          <Field label="Business name"><input className={input} value={newLead.company} onChange={(e) => setNewLead({ ...newLead, company: e.target.value })} /></Field>
          <Field label="Source">
            <select className={input} value={newLead.source} onChange={(e) => setNewLead({ ...newLead, source: e.target.value })}>
              {MANUAL_SOURCES.map((k) => <option key={k} value={k}>{SOURCE_LABELS[k]}</option>)}
            </select>
          </Field>
          <Field label="Expected value (₹)"><input type="number" min="0" className={input} value={newLead.value} onChange={(e) => setNewLead({ ...newLead, value: e.target.value })} /></Field>
          <Field label="Interested in" className="sm:col-span-2"><input className={input} value={newLead.service} onChange={(e) => setNewLead({ ...newLead, service: e.target.value })} placeholder="e.g. Restaurant website with online menu" /></Field>
          <Field label="Note" className="sm:col-span-2"><textarea rows={3} className={input} value={newLead.note} onChange={(e) => setNewLead({ ...newLead, note: e.target.value })} placeholder="What did they say?" /></Field>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setAdding(false)} className={btn.secondary}>Cancel</button>
          <button disabled={saving} onClick={createLead} className={btn.primary}>{saving ? 'Saving…' : 'Add lead'}</button>
        </div>
      </Modal>

      {/* Mark lost */}
      <Modal open={Boolean(lostFor)} onClose={() => setLostFor(null)} title="Why was this lead lost?">
        <p className="text-sm text-gray-400 mb-4">Tracking reasons shows you what to fix: pricing, speed of reply, or lead quality.</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {LOST_REASONS.map((r) => (
            <button key={r} onClick={() => setLostReason(r)} className={`px-3 py-1.5 rounded-full text-xs border ${lostReason === r ? 'border-red-400/60 bg-red-500/15 text-red-200' : 'border-white/10 text-gray-400 hover:text-white'}`}>{r}</button>
          ))}
        </div>
        <input className={input} value={lostReason} onChange={(e) => setLostReason(e.target.value)} placeholder="Or type a reason" />
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={() => setLostFor(null)} className={btn.secondary}>Cancel</button>
          <button onClick={() => { const l = lostFor; setLostFor(null); move(l, 'lost', lostReason || 'Not specified'); }} className={btn.danger}>Mark as lost</button>
        </div>
      </Modal>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

function LeadCard({ lead, now }) {
  const open = ['new', 'contacted', 'qualified', 'proposal'].includes(stageOf(lead));
  const f = open ? followUpLabel(lead.followUpAt, new Date(now)) : null;
  return (
    <div
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', lead._id)}
      className="rounded-xl border border-white/10 bg-[#0d0e16] hover:border-white/25 transition-colors cursor-grab active:cursor-grabbing"
    >
      <Link href={`/admin/leads/view?id=${lead._id}`} draggable={false} className="block p-3 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-sm leading-snug truncate">{lead.name || lead.email || lead.phone}</p>
          {lead.submissions > 1 && <span title="Submitted more than once" className="shrink-0 text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300">🔥 ×{lead.submissions}</span>}
        </div>
        {(lead.service || lead.company) && <p className="text-xs text-gray-400 mt-0.5 truncate">{lead.service || lead.company}</p>}
        <div className="flex items-center justify-between gap-2 mt-2.5 text-[11px]">
          <span className="text-gray-500 truncate">{SOURCE_LABELS[lead.source] || lead.source} · {timeAgo(lead.createdAt, now)}</span>
          {lead.value > 0 && <span className="text-gray-300 tabular-nums shrink-0">{formatINR(lead.value)}</span>}
        </div>
      </Link>
      {(f || lead.phone) && (
        <div className="flex items-center justify-between gap-2 mx-3 py-2 border-t border-white/5 text-[11px]">
          {f ? <span className={f.tone}>⏰ {f.text}</span> : <span />}
          {lead.phone && (
            <span className="flex gap-2">
              <a href={`tel:${lead.phone}`} className="text-gray-400 hover:text-white" title="Call">📞</a>
              <a href={waLink(lead.phone)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white" title="WhatsApp">💬</a>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
