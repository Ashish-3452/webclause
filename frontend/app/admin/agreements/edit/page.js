'use client';

import { Suspense, useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../../../../utils/api';
import AgreementDocument from '../../../../components/agreements/AgreementDocument';
import StatusBadge from '../../../../components/agreements/StatusBadge';
import { btn, input, card, Field, Modal, Toast, Spinner } from '../../../../components/agreements/ui';
import { computeTotals, formatINR, toDateInput, apiError, EDITABLE_STATUSES } from '../../../../lib/agreements';

const addDays = (days, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return toDateInput(d);
};

const EMPTY = {
  title: '',
  clientId: '',
  projectId: '',
  template: '',
  clientDetails: { name: '', email: '', phone: '', company: '', address: '', gstin: '' },
  scopeOfWork: '',
  deliverables: [],
  exclusions: [],
  timeline: { start: '', end: '' },
  revisionRounds: 2,
  supportMonths: 1,
  lineItems: [{ description: '', quantity: 1, rate: 0 }],
  discount: 0,
  taxRate: 0,
  paymentSchedule: [],
  paymentTerms: '',
  terms: [],
  internalNotes: '',
  validUntil: '',
};

const SCHEDULE_PRESETS = [
  { label: '50 / 50', rows: [['Advance', 50, 'On signing of this Agreement'], ['Final payment', 50, 'Before go-live / handover']] },
  { label: '40 / 30 / 30', rows: [['Advance', 40, 'On signing of this Agreement'], ['Design approval', 30, 'On approval of the design'], ['Final payment', 30, 'Before go-live / handover']] },
  { label: '100% advance', rows: [['Full payment', 100, 'On signing of this Agreement']] },
];

const SECTIONS = [
  ['basics', 'Basics'],
  ['client', 'Client details'],
  ['scope', 'Scope'],
  ['timeline', 'Timeline'],
  ['pricing', 'Pricing'],
  ['payments', 'Payment schedule'],
  ['terms', 'Terms'],
  ['notes', 'Internal notes'],
];

function Builder() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');
  const presetClientId = params.get('clientId'); // from the Leads CRM "Create agreement" button

  const [form, setForm] = useState(EMPTY);
  const [meta, setMeta] = useState({ status: 'draft', number: '' });
  const [templates, setTemplates] = useState([]);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [agency, setAgency] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickTemplate, setPickTemplate] = useState(!id);
  const [preview, setPreview] = useState(false);
  const [toast, setToast] = useState(null);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [t, c, p, ag, existing] = await Promise.all([
          api.get('/agreements/templates'),
          api.get('/clients'),
          api.get('/projects'),
          api.get('/agreements/agency'),
          id ? api.get(`/agreements/${id}`) : Promise.resolve(null),
        ]);
        setTemplates(t.data);
        setClients(Array.isArray(c.data) ? c.data : []);
        setProjects(Array.isArray(p.data) ? p.data : []);
        setAgency(ag.data);
        const clientList = Array.isArray(c.data) ? c.data : [];
        const preset = !existing && presetClientId && clientList.find((x) => x._id === presetClientId);
        if (preset) {
          setForm((f) => ({
            ...f,
            clientId: preset._id,
            clientDetails: { ...f.clientDetails, name: preset.name || '', email: preset.email || '', phone: preset.phone || '', company: preset.company || '' },
          }));
        }
        if (existing) {
          const a = existing.data;
          setMeta({ status: a.status, number: a.number, version: a.version });
          setForm({
            ...EMPTY,
            ...a,
            clientId: a.clientId?._id || a.clientId || '',
            projectId: a.projectId?._id || a.projectId || '',
            clientDetails: { ...EMPTY.clientDetails, ...(a.clientDetails || {}) },
            timeline: { start: toDateInput(a.timeline?.start), end: toDateInput(a.timeline?.end) },
            validUntil: toDateInput(a.validUntil),
            lineItems: a.lineItems?.length ? a.lineItems : EMPTY.lineItems,
            // Legacy agreements stored terms as free text in paymentTerms
            terms: a.terms || [],
          });
        }
      } catch (err) {
        setToast({ type: 'error', message: apiError(err, 'Could not load data') });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, presetClientId]);

  const set = useCallback((patch) => setForm((f) => ({ ...f, ...patch })), []);
  const totals = useMemo(() => computeTotals(form), [form]);
  const editable = EDITABLE_STATUSES.includes(meta.status);
  const clientProjects = projects.filter((p) => !form.clientId || (p.clientId?._id || p.clientId) === form.clientId);

  const applyTemplate = (t) => {
    const start = toDateInput(new Date());
    setForm((f) => ({
      ...f,
      template: t.id,
      title: f.title || t.title,
      scopeOfWork: t.scopeOfWork,
      deliverables: t.deliverables,
      exclusions: t.exclusions,
      revisionRounds: t.revisionRounds,
      supportMonths: t.supportMonths,
      lineItems: t.lineItems.map((x) => ({ ...x })),
      taxRate: t.taxRate,
      paymentSchedule: t.paymentSchedule.map((x) => ({ ...x })),
      terms: t.terms.map((x) => ({ ...x })),
      timeline: { start, end: addDays(t.durationDays) },
      validUntil: f.validUntil || addDays(14),
    }));
    setPickTemplate(false);
  };

  const selectClient = (clientId) => {
    const c = clients.find((x) => x._id === clientId);
    set({
      clientId,
      projectId: '',
      clientDetails: c
        ? { ...form.clientDetails, name: c.name || '', email: c.email || '', phone: c.phone || '', company: c.company || '' }
        : EMPTY.clientDetails,
    });
  };

  const localErrors = () => {
    const e = [];
    if (!form.title.trim()) e.push('Title is required');
    if (!form.clientId) e.push('Select a client');
    if (totals.total > 0 && form.paymentSchedule.length && totals.percentSum !== 100)
      e.push(`Payment schedule adds up to ${totals.percentSum}%, it must be 100%`);
    return e;
  };

  const save = async ({ send = false } = {}) => {
    const e = localErrors();
    setErrors(e);
    if (e.length) {
      setToast({ type: 'error', message: e[0] });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, projectId: form.projectId || null };
      ['_id', 'number', 'status', 'events', 'clientSignature', 'agencySignature', 'documentHash', 'versions', 'integrity'].forEach((k) => delete payload[k]);
      const res = id ? await api.put(`/agreements/${id}`, payload) : await api.post('/agreements', payload);
      const savedId = res.data._id;
      if (send) {
        const sent = await api.post(`/agreements/${savedId}/send`);
        router.push(`/admin/agreements/view?id=${savedId}&sent=${sent.data.emailed ? 1 : 0}`);
        return;
      }
      setToast({ type: 'success', message: 'Draft saved' });
      if (!id) router.replace(`/admin/agreements/edit?id=${savedId}`);
    } catch (err) {
      const list = err?.response?.data?.errors;
      if (list) setErrors(list);
      setToast({ type: 'error', message: apiError(err, 'Save failed') });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner /></div>;

  if (id && !editable) {
    return (
      <div className={`${card} max-w-xl mx-auto p-10 text-center mt-10`}>
        <p className="text-4xl mb-4">🔒</p>
        <h2 className="text-xl font-semibold">This agreement can&apos;t be edited right now</h2>
        <p className="text-gray-400 text-sm mt-2 mb-6">
          Status is <StatusBadge status={meta.status} />. Recall it to draft (if not signed) or create an amendment from the agreement page.
        </p>
        <Link href={`/admin/agreements/view?id=${id}`} className={btn.primary}>Open agreement</Link>
      </div>
    );
  }

  // ---------- Template picker (new agreements) ----------
  if (pickTemplate) {
    return (
      <div className="max-w-5xl mx-auto">
        <Link href="/admin/agreements" className={btn.ghost}>← Agreements</Link>
        <h1 className="text-3xl font-bold tracking-tight mt-3">Start a new agreement</h1>
        <p className="text-gray-400 text-sm mt-1 mb-8">Pick a template. Scope, pricing, payment schedule and legal terms are pre-filled, and you can edit everything.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <button
              key={t.id}
              onClick={() => applyTemplate(t)}
              className={`${card} p-5 text-left group hover:border-indigo-500/40 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-500/5 transition-all`}
            >
              <p className="font-semibold text-white group-hover:text-indigo-300 transition-colors">{t.name}</p>
              <p className="text-xs text-gray-400 mt-1.5 min-h-[2.5rem]">{t.description}</p>
              <div className="flex items-center justify-between mt-4 text-xs">
                <span className="text-gray-500">{t.deliverables.length} deliverables · {t.terms.length} clauses</span>
                <span className="text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">Use →</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const percentOk = !form.paymentSchedule.length || totals.percentSum === 100;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link href={id ? `/admin/agreements/view?id=${id}` : '/admin/agreements'} className={btn.ghost}>← Back</Link>
          <h1 className="text-2xl font-bold tracking-tight mt-2 flex items-center gap-3">
            {id ? 'Edit agreement' : 'New agreement'}
            <StatusBadge status={meta.status} />
          </h1>
          {meta.number && <p className="text-xs text-gray-500 font-mono mt-1">{meta.number}</p>}
        </div>
        {!id && (
          <button onClick={() => setPickTemplate(true)} className={btn.secondary}>Change template</button>
        )}
      </div>

      {meta.status === 'changes_requested' && form.changeRequest && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <p className="text-sm font-semibold text-amber-300">Client requested these changes</p>
          <p className="text-sm text-amber-100/90 mt-1 whitespace-pre-line">{form.changeRequest}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="space-y-6 min-w-0">
          {/* Section nav */}
          <nav className="flex gap-1.5 overflow-x-auto pb-1 sticky top-0 z-10 bg-[#07080d]/90 backdrop-blur py-2 -mt-2">
            {SECTIONS.map(([key, label]) => (
              <a key={key} href={`#${key}`} className="px-3 py-1.5 rounded-full text-xs text-gray-400 border border-white/10 hover:text-white hover:border-white/20 whitespace-nowrap">
                {label}
              </a>
            ))}
          </nav>

          <Section id="basics" title="Basics" subtitle="Who is this agreement for?">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Agreement title *" className="sm:col-span-2">
                <input className={input} value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Website Design & Development Agreement" />
              </Field>
              <Field label="Client *" hint={clients.length ? '' : 'No clients yet. A client must register first.'}>
                <select className={input} value={form.clientId} onChange={(e) => selectClient(e.target.value)}>
                  <option value="">Select client</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                  ))}
                </select>
              </Field>
              <Field label="Linked project" hint="When the agreement becomes active, the project moves to In progress.">
                <select className={input} value={form.projectId || ''} onChange={(e) => set({ projectId: e.target.value })}>
                  <option value="">None</option>
                  {clientProjects.map((p) => (
                    <option key={p._id} value={p._id}>{p.title}</option>
                  ))}
                </select>
              </Field>
              <Field label="Offer valid until" hint="Unsigned agreements expire after this date. Default is 14 days.">
                <input type="date" className={input} value={form.validUntil || ''} onChange={(e) => set({ validUntil: e.target.value })} />
              </Field>
            </div>
          </Section>

          <Section id="client" title="Client details" subtitle="Printed on the agreement. Address & GSTIN are needed for GST invoices.">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                ['name', 'Contact person *'],
                ['company', 'Company / business name'],
                ['email', 'Email *'],
                ['phone', 'Phone'],
                ['gstin', 'GSTIN (optional)'],
              ].map(([k, label]) => (
                <Field key={k} label={label}>
                  <input
                    className={input}
                    value={form.clientDetails[k] || ''}
                    onChange={(e) => set({ clientDetails: { ...form.clientDetails, [k]: e.target.value } })}
                  />
                </Field>
              ))}
              <Field label="Billing address" className="sm:col-span-2">
                <textarea rows={2} className={input} value={form.clientDetails.address || ''} onChange={(e) => set({ clientDetails: { ...form.clientDetails, address: e.target.value } })} />
              </Field>
            </div>
          </Section>

          <Section id="scope" title="Scope of work" subtitle="Clear scope = no scope creep. List exactly what is and isn't included.">
            <Field label="Project overview">
              <textarea rows={4} className={input} value={form.scopeOfWork} onChange={(e) => set({ scopeOfWork: e.target.value })} />
            </Field>
            <div className="grid md:grid-cols-2 gap-4 mt-4">
              <Field label="Deliverables (one per line)">
                <LinesInput value={form.deliverables} onChange={(v) => set({ deliverables: v })} rows={8} />
              </Field>
              <Field label="Not included (one per line)">
                <LinesInput value={form.exclusions} onChange={(v) => set({ exclusions: v })} rows={8} />
              </Field>
            </div>
          </Section>

          <Section id="timeline" title="Timeline & support">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Field label="Start date">
                <input type="date" className={input} value={form.timeline.start || ''} onChange={(e) => set({ timeline: { ...form.timeline, start: e.target.value } })} />
              </Field>
              <Field label="Target delivery">
                <input type="date" className={input} value={form.timeline.end || ''} onChange={(e) => set({ timeline: { ...form.timeline, end: e.target.value } })} />
              </Field>
              <Field label="Revision rounds">
                <input type="number" min="0" className={input} value={form.revisionRounds} onChange={(e) => set({ revisionRounds: e.target.value })} />
              </Field>
              <Field label="Free support (months)">
                <input type="number" min="0" className={input} value={form.supportMonths} onChange={(e) => set({ supportMonths: e.target.value })} />
              </Field>
            </div>
          </Section>

          <Section id="pricing" title="Pricing" subtitle="Totals are calculated automatically (and re-checked on the server).">
            <div className="space-y-2">
              <div className="hidden sm:grid grid-cols-[1fr_80px_130px_120px_32px] gap-2 text-[11px] uppercase tracking-wider text-gray-500 px-1">
                <span>Description</span><span>Qty</span><span>Rate (₹)</span><span className="text-right">Amount</span><span />
              </div>
              {form.lineItems.map((it, i) => (
                <div key={i} className="grid grid-cols-[1fr_32px] sm:grid-cols-[1fr_80px_130px_120px_32px] gap-2 items-center">
                  <input className={input} placeholder="e.g. Website design & development" value={it.description} onChange={(e) => set({ lineItems: updateAt(form.lineItems, i, { description: e.target.value }) })} />
                  <RemoveBtn className="flex sm:hidden" onClick={() => set({ lineItems: form.lineItems.filter((_, j) => j !== i) })} />
                  <input type="number" min="0" className={input} value={it.quantity} onChange={(e) => set({ lineItems: updateAt(form.lineItems, i, { quantity: e.target.value }) })} />
                  <input type="number" min="0" className={input} value={it.rate} onChange={(e) => set({ lineItems: updateAt(form.lineItems, i, { rate: e.target.value }) })} />
                  <span className="text-right text-sm tabular-nums text-gray-300">{formatINR((Number(it.quantity) || 0) * (Number(it.rate) || 0))}</span>
                  <RemoveBtn className="hidden sm:flex" onClick={() => set({ lineItems: form.lineItems.filter((_, j) => j !== i) })} />
                </div>
              ))}
              <button onClick={() => set({ lineItems: [...form.lineItems, { description: '', quantity: 1, rate: 0 }] })} className={btn.ghost}>+ Add line item</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
              <Field label="Discount (₹)">
                <input type="number" min="0" className={input} value={form.discount} onChange={(e) => set({ discount: e.target.value })} />
              </Field>
              <Field label="GST" hint={agency?.gstin ? '' : 'Add AGENCY_GSTIN in .env when you are GST registered.'}>
                <select className={input} value={form.taxRate} onChange={(e) => set({ taxRate: Number(e.target.value) })}>
                  <option value={0}>No GST</option>
                  <option value={18}>GST 18%</option>
                </select>
              </Field>
            </div>
          </Section>

          <Section id="payments" title="Payment schedule" subtitle="Milestone-based payments protect your cash flow. Always take an advance.">
            <div className="flex flex-wrap gap-2 mb-4">
              {SCHEDULE_PRESETS.map((p) => (
                <button key={p.label} onClick={() => set({ paymentSchedule: p.rows.map(([label, percent, due]) => ({ label, percent, due })) })} className={btn.ghost + ' border border-white/10'}>
                  {p.label}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {totals.schedule.map((m, i) => (
                <div key={i} className="grid grid-cols-[1fr_32px] sm:grid-cols-[160px_1fr_80px_110px_32px] gap-2 items-center">
                  <input className={input} placeholder="Milestone" value={m.label} onChange={(e) => set({ paymentSchedule: updateAt(form.paymentSchedule, i, { label: e.target.value }) })} />
                  <RemoveBtn className="flex sm:hidden" onClick={() => set({ paymentSchedule: form.paymentSchedule.filter((_, j) => j !== i) })} />
                  <input className={input} placeholder="When is it due?" value={m.due} onChange={(e) => set({ paymentSchedule: updateAt(form.paymentSchedule, i, { due: e.target.value }) })} />
                  <div className="relative">
                    <input type="number" min="0" max="100" className={input + ' pr-7'} value={m.percent} onChange={(e) => set({ paymentSchedule: updateAt(form.paymentSchedule, i, { percent: e.target.value }) })} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500">%</span>
                  </div>
                  <span className="text-right text-sm tabular-nums text-gray-300">{formatINR(m.amount)}</span>
                  <RemoveBtn className="hidden sm:flex" onClick={() => set({ paymentSchedule: form.paymentSchedule.filter((_, j) => j !== i) })} />
                </div>
              ))}
              <div className="flex items-center justify-between">
                <button onClick={() => set({ paymentSchedule: [...form.paymentSchedule, { label: '', percent: 0, due: '' }] })} className={btn.ghost}>+ Add milestone</button>
                {form.paymentSchedule.length > 0 && (
                  <span className={`text-xs font-medium ${percentOk ? 'text-emerald-400' : 'text-amber-400'}`}>
                    Total: {totals.percentSum}% {percentOk ? '✓' : '(must be 100%)'}
                  </span>
                )}
              </div>
            </div>
            <Field label="Additional payment notes (bank / UPI details, etc.)" className="mt-5">
              <textarea rows={3} className={input} value={form.paymentTerms} onChange={(e) => set({ paymentTerms: e.target.value })} placeholder="Payments can be made online via the client portal, UPI or bank transfer." />
            </Field>
          </Section>

          <Section id="terms" title="Terms & conditions" subtitle="Standard clauses protect you: IP on full payment, change requests, late payment, termination, jurisdiction.">
            <div className="space-y-3">
              {form.terms.map((t, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-gray-950/40 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-500 w-6">{i + 1}.</span>
                    <input className={input + ' font-medium'} value={t.heading} onChange={(e) => set({ terms: updateAt(form.terms, i, { heading: e.target.value }) })} placeholder="Clause heading" />
                    <button disabled={i === 0} onClick={() => set({ terms: move(form.terms, i, -1) })} className={btn.ghost + ' disabled:opacity-30'} title="Move up">↑</button>
                    <button disabled={i === form.terms.length - 1} onClick={() => set({ terms: move(form.terms, i, 1) })} className={btn.ghost + ' disabled:opacity-30'} title="Move down">↓</button>
                    <RemoveBtn onClick={() => set({ terms: form.terms.filter((_, j) => j !== i) })} />
                  </div>
                  <textarea rows={3} className={input + ' text-[13px] text-gray-300'} value={t.body} onChange={(e) => set({ terms: updateAt(form.terms, i, { body: e.target.value }) })} />
                </div>
              ))}
              <button onClick={() => set({ terms: [...form.terms, { heading: '', body: '' }] })} className={btn.ghost}>+ Add clause</button>
            </div>
          </Section>

          <Section id="notes" title="Internal notes" subtitle="Only visible to admins. Never shown to the client.">
            <textarea rows={3} className={input} value={form.internalNotes} onChange={(e) => set({ internalNotes: e.target.value })} placeholder="e.g. Client prefers WhatsApp. Negotiated 10% discount on call." />
          </Section>
        </div>

        {/* Sticky summary */}
        <aside className="lg:sticky lg:top-4 space-y-4">
          <div className={`${card} p-5`}>
            <p className="text-xs uppercase tracking-wider text-gray-400">Agreement value</p>
            <p className="text-3xl font-bold mt-1 tabular-nums">{formatINR(totals.total)}</p>
            <dl className="mt-4 space-y-1.5 text-sm">
              <SumRow k="Subtotal" v={formatINR(totals.subtotal)} />
              {totals.discount > 0 && <SumRow k="Discount" v={`− ${formatINR(totals.discount)}`} />}
              {Number(form.taxRate) > 0 && <SumRow k={`GST ${form.taxRate}%`} v={formatINR(totals.taxAmount)} />}
              {totals.schedule[0] && <SumRow k={`${totals.schedule[0].label || 'First'} payment`} v={formatINR(totals.schedule[0].amount)} highlight />}
            </dl>
            {errors.length > 0 && (
              <ul className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200 space-y-1">
                {errors.map((e) => <li key={e}>• {e}</li>)}
              </ul>
            )}
            <div className="grid gap-2 mt-5">
              <button disabled={saving} onClick={() => save({ send: true })} className={btn.primary}>
                {saving ? 'Working…' : meta.status === 'changes_requested' ? 'Save & re-send to client' : 'Save & send to client'}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button disabled={saving} onClick={() => save()} className={btn.secondary}>Save draft</button>
                <button onClick={() => setPreview(true)} className={btn.secondary}>Preview</button>
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-3">The client gets an email with a secure link to review, sign, or request changes.</p>
          </div>
          <div className={`${card} p-5 text-xs text-gray-400 space-y-2`}>
            <p className="font-semibold text-gray-200 text-sm">💡 Pro tips</p>
            <p>• Take at least 40–50% advance before starting.</p>
            <p>• List exclusions clearly. It prevents arguments later.</p>
            <p>• Keep the offer valid for 7–14 days to create urgency.</p>
          </div>
        </aside>
      </div>

      <Modal open={preview} onClose={() => setPreview(false)} title="Client preview" wide>
        <AgreementDocument preview agency={agency} agreement={{ ...form, ...meta, status: 'draft', clientId: clients.find((c) => c._id === form.clientId) }} />
      </Modal>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

// ---------- small helpers ----------
const updateAt = (arr, i, patch) => arr.map((x, j) => (j === i ? { ...x, ...patch } : x));
const move = (arr, i, dir) => {
  const copy = [...arr];
  [copy[i], copy[i + dir]] = [copy[i + dir], copy[i]];
  return copy;
};

function Section({ id, title, subtitle, children }) {
  return (
    <section id={id} className={`${card} p-6 scroll-mt-16`}>
      <h2 className="text-base font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-gray-500 mt-0.5 mb-5">{subtitle}</p>}
      {!subtitle && <div className="mb-5" />}
      {children}
    </section>
  );
}

// Edit an array of strings as "one per line" text without losing the cursor on blank lines
function LinesInput({ value, onChange, rows }) {
  const parse = (t) => t.split('\n').map((s) => s.trim()).filter(Boolean);
  const [text, setText] = useState((value || []).join('\n'));
  const [prevValue, setPrevValue] = useState(value);
  // Sync when the value changes from outside (e.g. a template is applied)
  if (value !== prevValue) {
    setPrevValue(value);
    if (JSON.stringify(parse(text)) !== JSON.stringify(value || [])) setText((value || []).join('\n'));
  }
  return (
    <textarea
      rows={rows}
      className={input + ' text-[13px]'}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

function RemoveBtn({ onClick, className = 'flex' }) {
  return (
    <button onClick={onClick} className={`w-8 h-8 shrink-0 items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 ${className}`} title="Remove">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
    </button>
  );
}

function SumRow({ k, v, highlight }) {
  return (
    <div className={`flex justify-between ${highlight ? 'text-indigo-300 pt-1.5 border-t border-white/10' : 'text-gray-400'}`}>
      <dt>{k}</dt>
      <dd className="tabular-nums">{v}</dd>
    </div>
  );
}

export default function AgreementBuilderPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Spinner /></div>}>
      <Builder />
    </Suspense>
  );
}
