'use client';

import { Suspense, useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '../../../../utils/api';
import { btn, input, card, Field, Toast, Spinner } from '../../../../components/agreements/ui';
import { computeTotals, formatINR, toDateInput, apiError } from '../../../../lib/agreements';

const QUICK_ITEMS = [
  ['Domain renewal (1 year)', 1000],
  ['Hosting renewal (1 year)', 3000],
  ['Website maintenance (per month)', 1500],
  ['Additional page design & development', 1500],
  ['Change request / extra development (per hour)', 500],
];

function InvoiceEditor() {
  const router = useRouter();
  const id = useSearchParams().get('id');
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [locked, setLocked] = useState(null); // reason the invoice can't be edited
  const [isMilestone, setIsMilestone] = useState(false);
  const [form, setForm] = useState(() => ({
    clientId: '',
    projectId: '',
    title: '',
    lineItems: [{ description: '', quantity: 1, rate: 0 }],
    discount: 0,
    taxRate: 0,
    dueDate: toDateInput(new Date(Date.now() + 7 * 86400000)), // lazy initialiser: runs once
    notes: '',
    internalNotes: '',
  }));

  useEffect(() => {
    Promise.all([api.get('/clients'), api.get('/projects'), id ? api.get(`/invoices/${id}`) : null])
      .then(([c, p, inv]) => {
        setClients(Array.isArray(c.data) ? c.data : []);
        setProjects(Array.isArray(p.data) ? p.data : []);
        if (inv) {
          const d = inv.data;
          if (d.payments?.length || !['draft', 'sent'].includes(d.status)) setLocked(`This invoice is ${d.status.replace('_', ' ')} and can no longer be edited.`);
          setIsMilestone(Boolean(d.milestoneId));
          setForm({
            clientId: d.clientId?._id || d.clientId,
            projectId: d.projectId?._id || d.projectId || '',
            title: d.title || '',
            lineItems: d.lineItems?.length ? d.lineItems : [{ description: '', quantity: 1, rate: 0 }],
            discount: d.discount || 0,
            taxRate: d.taxRate || 0,
            dueDate: toDateInput(d.dueDate),
            notes: d.notes || '',
            internalNotes: d.internalNotes || '',
          });
        }
      })
      .catch((err) => setToast({ type: 'error', message: apiError(err) }))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const totals = useMemo(() => computeTotals(form), [form]);
  const updateItem = (i, patch) => set({ lineItems: form.lineItems.map((x, j) => (j === i ? { ...x, ...patch } : x)) });

  const save = async (send) => {
    if (!form.clientId) return setToast({ type: 'error', message: 'Select a client' });
    if (!(totals.total > 0)) return setToast({ type: 'error', message: 'Add at least one item with an amount' });
    setSaving(true);
    try {
      const payload = { ...form, projectId: form.projectId || null };
      if (isMilestone) ['lineItems', 'discount', 'taxRate'].forEach((k) => delete payload[k]);
      const res = id ? await api.put(`/invoices/${id}`, payload) : await api.post('/invoices', payload);
      const invId = res.data._id;
      if (send) await api.post(`/invoices/${invId}/send`);
      router.push(`/admin/invoices/view?id=${invId}`);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Save failed') });
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-32"><Spinner /></div>;
  if (locked)
    return (
      <div className={`${card} max-w-xl mx-auto p-10 text-center mt-10`}>
        <p className="text-4xl mb-3">🔒</p>
        <p className="text-gray-300">{locked}</p>
        <Link href={`/admin/invoices/view?id=${id}`} className={`${btn.primary} mt-6`}>Open invoice</Link>
      </div>
    );

  const clientProjects = projects.filter((p) => (p.clientId?._id || p.clientId) === form.clientId);

  return (
    <div className="max-w-6xl mx-auto">
      <Link href={id ? `/admin/invoices/view?id=${id}` : '/admin/invoices'} className={btn.ghost}>← Back</Link>
      <h1 className="text-2xl font-bold tracking-tight mt-2 mb-6">{id ? 'Edit invoice' : 'New invoice'}</h1>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="space-y-6">
          <section className={`${card} p-6 grid sm:grid-cols-2 gap-4`}>
            <Field label="Client *">
              <select className={input} disabled={Boolean(id)} value={form.clientId} onChange={(e) => set({ clientId: e.target.value, projectId: '' })}>
                <option value="">Select client</option>
                {clients.map((c) => <option key={c._id} value={c._id}>{c.name} ({c.email})</option>)}
              </select>
            </Field>
            <Field label="Project (optional)">
              <select className={input} value={form.projectId} onChange={(e) => set({ projectId: e.target.value })}>
                <option value="">None</option>
                {clientProjects.map((p) => <option key={p._id} value={p._id}>{p.title}</option>)}
              </select>
            </Field>
            <Field label="Invoice title" className="sm:col-span-2">
              <input className={input} placeholder="e.g. Hosting & domain renewal 2026" value={form.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Due date">
              <input type="date" className={input} value={form.dueDate} onChange={(e) => set({ dueDate: e.target.value })} />
            </Field>
            <Field label="GST">
              <select className={input} disabled={isMilestone} value={form.taxRate} onChange={(e) => set({ taxRate: Number(e.target.value) })}>
                <option value={0}>No GST</option>
                <option value={18}>GST 18%</option>
              </select>
            </Field>
          </section>

          <section className={`${card} p-6`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Items</h2>
              {isMilestone && <span className="text-xs text-amber-300">Amounts come from the agreement milestone</span>}
            </div>
            {!isMilestone && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {QUICK_ITEMS.map(([d, r]) => (
                  <button key={d} onClick={() => set({ lineItems: [...form.lineItems.filter((x) => x.description || x.rate), { description: d, quantity: 1, rate: r }] })} className="px-2.5 py-1 rounded-full text-[11px] text-gray-400 border border-white/10 hover:text-white hover:border-white/20">
                    + {d}
                  </button>
                ))}
              </div>
            )}
            <div className="space-y-2">
              {form.lineItems.map((it, i) => (
                <div key={i} className="grid grid-cols-[1fr_70px_110px_32px] gap-2 items-center">
                  <input disabled={isMilestone} className={input} placeholder="Description" value={it.description} onChange={(e) => updateItem(i, { description: e.target.value })} />
                  <input disabled={isMilestone} type="number" min="0" className={input} value={it.quantity} onChange={(e) => updateItem(i, { quantity: e.target.value })} />
                  <input disabled={isMilestone} type="number" min="0" className={input} value={it.rate} onChange={(e) => updateItem(i, { rate: e.target.value })} />
                  {!isMilestone && (
                    <button onClick={() => set({ lineItems: form.lineItems.filter((_, j) => j !== i) })} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10">✕</button>
                  )}
                </div>
              ))}
            </div>
            {!isMilestone && (
              <>
                <button onClick={() => set({ lineItems: [...form.lineItems, { description: '', quantity: 1, rate: 0 }] })} className={`${btn.ghost} mt-2`}>+ Add item</button>
                <Field label="Discount (₹)" className="mt-4 max-w-[200px]">
                  <input type="number" min="0" className={input} value={form.discount} onChange={(e) => set({ discount: e.target.value })} />
                </Field>
              </>
            )}
          </section>

          <section className={`${card} p-6 grid sm:grid-cols-2 gap-4`}>
            <Field label="Notes on invoice"><textarea rows={3} className={input} value={form.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Thank you for your business!" /></Field>
            <Field label="Internal notes (admin only)"><textarea rows={3} className={input} value={form.internalNotes} onChange={(e) => set({ internalNotes: e.target.value })} /></Field>
          </section>
        </div>

        <aside className={`${card} p-5 lg:sticky lg:top-4`}>
          <p className="text-xs uppercase tracking-wider text-gray-400">Invoice total</p>
          <p className="text-3xl font-bold mt-1 tabular-nums">{formatINR(totals.total)}</p>
          <dl className="mt-3 space-y-1 text-sm text-gray-400">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
            {totals.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>− {formatINR(totals.discount)}</dd></div>}
            {form.taxRate > 0 && <div className="flex justify-between"><dt>GST {form.taxRate}%</dt><dd>{formatINR(totals.taxAmount)}</dd></div>}
          </dl>
          <div className="grid gap-2 mt-5">
            <button disabled={saving} onClick={() => save(true)} className={btn.primary}>{saving ? 'Saving…' : id ? 'Save & send' : 'Create & send to client'}</button>
            <button disabled={saving} onClick={() => save(false)} className={btn.secondary}>{id ? 'Save' : 'Save as draft'}</button>
          </div>
        </aside>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function InvoiceEditPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-32"><Spinner /></div>}>
      <InvoiceEditor />
    </Suspense>
  );
}
