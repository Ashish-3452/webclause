'use client';

import { useCallback, useEffect, useState } from 'react';
import api from '../../../utils/api';
import { btn, input, Field, Modal, Toast, Spinner } from '../../../components/agreements/ui';
import { PageHeader, StatTile, Badge, EmptyNote, table } from '../../../components/admin/kit';
import { formatINR, formatDate, apiError } from '../../../lib/agreements';

const EMPTY = { name: '', email: '', phone: '', company: '' };
const waLink = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  return d.length >= 10 ? `https://wa.me/${d.length === 10 ? `91${d}` : d}` : null;
};

function ClientForm({ initial, editing, onSaved, onCancel }) {
  const [form, setForm] = useState(initial);
  const [invite, setInvite] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await api.put(`/clients/${editing}`, form);
      else await api.post('/clients', { ...form, sendInvite: invite });
      onSaved(editing ? 'Client updated' : invite ? `Client added and invite emailed to ${form.email}` : 'Client added');
    } catch (err) {
      setError(apiError(err, 'Could not save the client'));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name *">
          <input required maxLength={120} value={form.name} onChange={set('name')} className={input} />
        </Field>
        <Field label="Email *">
          <input required type="email" maxLength={254} value={form.email} onChange={set('email')} className={input} />
        </Field>
        <Field label="Phone / WhatsApp">
          <input maxLength={20} value={form.phone} onChange={set('phone')} className={input} />
        </Field>
        <Field label="Business name">
          <input maxLength={120} value={form.company} onChange={set('company')} className={input} />
        </Field>
      </div>
      {!editing && (
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} className="h-4 w-4 accent-[#4b4ff0]" />
          Email them a link to set their Client Portal password
        </label>
      )}
      {error && <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>}
      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={busy} className={btn.primary}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add client'}</button>
        <button type="button" onClick={onCancel} className={btn.secondary}>Cancel</button>
      </div>
    </form>
  );
}

export default function AdminClients() {
  const [clients, setClients] = useState(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // { id, initial }
  const [toast, setToast] = useState(null);

  const load = useCallback(() => api.get('/clients').then((r) => setClients(Array.isArray(r.data) ? r.data : [])).catch(() => setClients([])), []);
  useEffect(() => {
    load();
  }, [load]);

  const act = async (fn, ok) => {
    try {
      const r = await fn();
      setToast({ type: 'success', message: r?.data?.message || ok });
      load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    }
  };

  if (!clients) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const q = search.trim().toLowerCase();
  const shown = clients.filter((c) => !q || [c.name, c.email, c.phone, c.company].some((v) => String(v || '').toLowerCase().includes(q)));
  const totalDue = clients.reduce((s, c) => s + c.due, 0);
  const totalPaid = clients.reduce((s, c) => s + c.paid, 0);

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader title="Clients" text="Everyone with a Client Portal account.">
        <button onClick={() => setModal({ id: null, initial: EMPTY })} className={btn.primary}>+ Add client</button>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile label="Clients" value={clients.length} note={`${clients.filter((c) => c.activeProjects).length} with active projects`} />
        <StatTile label="Received" value={formatINR(totalPaid)} note="All time" />
        <StatTile label="To collect" value={formatINR(totalDue)} note={`${clients.filter((c) => c.due > 0).length} clients`} href="/admin/invoices" />
        <StatTile label="Invites pending" value={clients.filter((c) => c.invitePending).length} note="Never signed in yet" />
      </div>

      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, phone or business" className={`${input} mb-4 max-w-md`} />

      {shown.length ? (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead className={table.head}>
              <tr>
                <th className={table.th}>Client</th>
                <th className={table.th}>Contact</th>
                <th className={table.th}>Projects</th>
                <th className={`${table.th} text-right`}>Paid</th>
                <th className={`${table.th} text-right`}>Due</th>
                <th className={table.th}>Status</th>
                <th className={table.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => {
                const wa = waLink(c.phone);
                return (
                  <tr key={c._id} className={table.row}>
                    <td className={table.td}>
                      <p className="font-medium text-white">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.company || `Since ${formatDate(c.createdAt)}`}</p>
                    </td>
                    <td className={table.td}>
                      <a href={`mailto:${c.email}`} className="block text-gray-300 hover:text-white">{c.email}</a>
                      {c.phone && (wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="text-xs text-gray-500 hover:text-emerald-300">{c.phone} · WhatsApp</a> : <span className="text-xs text-gray-500">{c.phone}</span>)}
                    </td>
                    <td className={`${table.td} text-gray-300`}>{c.projects ? `${c.activeProjects} active / ${c.projects}` : <span className="text-gray-600">None</span>}</td>
                    <td className={`${table.td} text-right tabular-nums text-gray-300`}>{c.paid ? formatINR(c.paid) : '–'}</td>
                    <td className={`${table.td} text-right tabular-nums ${c.due > 0 ? 'font-semibold text-white' : 'text-gray-600'}`}>{c.due > 0 ? formatINR(c.due) : '–'}</td>
                    <td className={table.td}>
                      <div className="flex flex-wrap gap-1.5">
                        {c.invitePending && <Badge tone="amber">Invite pending</Badge>}
                        {c.toSign > 0 && <Badge tone="brand">To sign</Badge>}
                        {c.openTickets > 0 && <Badge tone="gray">{c.openTickets} support</Badge>}
                        {!c.invitePending && !c.toSign && !c.openTickets && <span className="text-xs text-gray-500">{c.lastLoginAt ? `Seen ${formatDate(c.lastLoginAt)}` : '–'}</span>}
                      </div>
                    </td>
                    <td className={`${table.td} whitespace-nowrap text-right`}>
                      {c.invitePending && (
                        <button onClick={() => act(() => api.post(`/clients/${c._id}/invite`), 'Invite sent')} className={btn.ghost}>Resend invite</button>
                      )}
                      <button onClick={() => setModal({ id: c._id, initial: { name: c.name, email: c.email, phone: c.phone || '', company: c.company || '' } })} className={btn.ghost}>Edit</button>
                      <button
                        onClick={() => window.confirm(`Delete ${c.name}'s account? This is only possible when they have no invoices, agreements or projects.`) && act(() => api.delete(`/clients/${c._id}`), 'Client removed')}
                        className={`${btn.ghost} hover:text-red-300`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10">
          <EmptyNote>{clients.length ? 'No clients match.' : 'No clients yet. Add one here, or convert a lead from the Leads page.'}</EmptyNote>
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={() => setModal(null)} title={modal?.id ? 'Edit client' : 'Add client'}>
        {modal && (
          <ClientForm
            key={modal.id || 'new'}
            initial={modal.initial}
            editing={modal.id}
            onCancel={() => setModal(null)}
            onSaved={(message) => {
              setModal(null);
              setToast({ type: 'success', message });
              load();
            }}
          />
        )}
      </Modal>
    </>
  );
}
