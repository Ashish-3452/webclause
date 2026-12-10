'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { btn, input, Field, Modal, Toast, Spinner } from '../../../components/agreements/ui';
import { PageHeader, EmptyNote } from '../../../components/admin/kit';
import { ProjectStatusBadge, ProgressBar, projectProgress, PROJECT_STATUS } from '../../../components/portal/Rows';
import { formatDate, toDateInput, apiError } from '../../../lib/agreements';

const EMPTY = { title: '', clientId: '', description: '', status: 'inquiry', milestones: [], timeline: { start: '', end: '' }, notify: true };
const TEMPLATE = ['Planning & sitemap', 'Design approval', 'Development', 'Content & testing', 'Launch'];
const FILTERS = [['active', 'Active'], ['inquiry', 'Planning'], ['in-progress', 'In progress'], ['on-hold', 'On hold'], ['completed', 'Completed'], ['all', 'All']];

const toForm = (p) => ({
  title: p.title || '',
  clientId: p.clientId?._id || p.clientId || '',
  description: p.description || '',
  status: p.status || 'inquiry',
  milestones: (p.milestones || []).map((m) => ({ _id: m._id, title: m.title, completed: Boolean(m.completed) })),
  timeline: { start: toDateInput(p.timeline?.start), end: toDateInput(p.timeline?.end) },
  notify: true,
});

function ProjectForm({ initial, editing, clients, onSaved, onCancel, onDelete }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const setMs = (list) => setForm({ ...form, milestones: list });
  const move = (i, d) => {
    const list = [...form.milestones];
    [list[i], list[i + d]] = [list[i + d], list[i]];
    setMs(list);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const body = { ...form, milestones: form.milestones.filter((m) => m.title.trim()) };
      const r = editing ? await api.put(`/projects/${editing}`, body) : await api.post('/projects', body);
      onSaved(r.data, editing ? 'Project updated' : 'Project created');
    } catch (err) {
      setError(apiError(err, 'Could not save the project'));
      setSaving(false);
    }
  };

  const done = form.milestones.filter((m) => m.completed).length;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Project title *">
          <input required maxLength={200} value={form.title} onChange={set('title')} className={input} placeholder="e.g. Sharma Clinic website" />
        </Field>
        <Field label="Client *">
          <select required value={form.clientId} onChange={set('clientId')} className={input}>
            <option value="">Choose a client</option>
            {clients.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}{c.company ? ` · ${c.company}` : ''}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Description" hint="The client sees this in their portal.">
        <textarea rows={2} maxLength={3000} value={form.description} onChange={set('description')} className={`${input} resize-y`} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Status">
          <select value={form.status} onChange={set('status')} className={input}>
            {Object.entries(PROJECT_STATUS).map(([v, m]) => (
              <option key={v} value={v}>{m.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Start date">
          <input type="date" value={form.timeline.start} onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, start: e.target.value } })} className={input} />
        </Field>
        <Field label="Target date">
          <input type="date" value={form.timeline.end} onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, end: e.target.value } })} className={input} />
        </Field>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-gray-400">Milestones {form.milestones.length > 0 && `(${done}/${form.milestones.length} done)`}</span>
          {form.milestones.length === 0 && (
            <button type="button" className={btn.ghost} onClick={() => setMs(TEMPLATE.map((title) => ({ title, completed: false })))}>
              Use standard website milestones
            </button>
          )}
        </div>
        <ul className="space-y-2">
          {form.milestones.map((m, i) => (
            <li key={m._id || i} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={m.completed}
                onChange={() => setMs(form.milestones.map((x, j) => (j === i ? { ...x, completed: !x.completed } : x)))}
                className="h-4 w-4 shrink-0 accent-[#4b4ff0]"
                aria-label={`Mark "${m.title || 'milestone'}" done`}
              />
              <input
                value={m.title}
                maxLength={200}
                onChange={(e) => setMs(form.milestones.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                className={`${input} ${m.completed ? 'text-gray-500 line-through' : ''}`}
                placeholder="Milestone"
              />
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className={`${btn.ghost} disabled:opacity-30`} aria-label="Move up">↑</button>
              <button type="button" disabled={i === form.milestones.length - 1} onClick={() => move(i, 1)} className={`${btn.ghost} disabled:opacity-30`} aria-label="Move down">↓</button>
              <button type="button" onClick={() => setMs(form.milestones.filter((_, j) => j !== i))} className={`${btn.ghost} hover:text-red-300`} aria-label="Remove">✕</button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setMs([...form.milestones, { title: '', completed: false }])} className={`${btn.ghost} mt-2`}>
          + Add milestone
        </button>
      </div>

      {editing && (
        <label className="flex items-center gap-2 text-sm text-gray-300">
          <input type="checkbox" checked={form.notify} onChange={(e) => setForm({ ...form, notify: e.target.checked })} className="h-4 w-4 accent-[#4b4ff0]" />
          Email the client when a milestone is finished or the project is completed
        </label>
      )}

      {error && <p className="rounded-xl bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button type="submit" disabled={saving} className={btn.primary}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Create project'}</button>
        <button type="button" onClick={onCancel} className={btn.secondary}>Cancel</button>
        {editing && (
          <button type="button" onClick={onDelete} className={`${btn.danger} ml-auto`}>Delete</button>
        )}
      </div>
    </form>
  );
}

export default function AdminProjects() {
  const [projects, setProjects] = useState(null);
  const [clients, setClients] = useState([]);
  const [filter, setFilter] = useState('active');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // { id, initial }
  const [toast, setToast] = useState(null);

  const load = useCallback(
    () =>
      api
        .get('/projects')
        .then((r) => (Array.isArray(r.data) ? r.data : []))
        .catch(() => [])
        .then((list) => {
          setProjects(list);
          return list;
        }),
    []
  );

  useEffect(() => {
    load().then((list) => {
      // Opened from the dashboard as /admin/projects?edit=<id>
      const p = list.find((x) => x._id === new URLSearchParams(window.location.search).get('edit'));
      if (p) setModal({ id: p._id, initial: toForm(p) });
    });
    api.get('/clients').then((r) => setClients(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, [load]);

  const close = () => {
    setModal(null);
    if (window.location.search) window.history.replaceState(null, '', '/admin/projects');
  };

  const saved = (p, message) => {
    close();
    setToast({ type: 'success', message });
    load();
  };

  const remove = async () => {
    if (!window.confirm('Delete this project? Its invoices and agreements are kept.')) return;
    try {
      await api.delete(`/projects/${modal.id}`);
      close();
      setToast({ type: 'success', message: 'Project deleted' });
      load();
    } catch (err) {
      setToast({ type: 'error', message: apiError(err) });
    }
  };

  if (!projects) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const q = search.trim().toLowerCase();
  const shown = projects
    .filter((p) => (filter === 'all' ? true : filter === 'active' ? p.status !== 'completed' : p.status === filter))
    .filter((p) => !q || [p.title, p.clientId?.name, p.clientId?.company, p.clientId?.email].some((v) => String(v || '').toLowerCase().includes(q)));
  const count = (f) => projects.filter((p) => (f === 'all' ? true : f === 'active' ? p.status !== 'completed' : p.status === f)).length;

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />
      <PageHeader title="Projects" text="Milestones you tick here show up in the client's portal.">
        <button onClick={() => setModal({ id: null, initial: EMPTY })} className={btn.primary}>+ New project</button>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
          {FILTERS.map(([v, l]) => (
            <button
              key={v}
              onClick={() => setFilter(v)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${filter === v ? 'bg-white/10 font-medium text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {l} <span className="text-xs text-gray-500">{count(v)}</span>
            </button>
          ))}
        </div>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search project or client" className={`${input} max-w-xs`} />
      </div>

      {shown.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => {
            const { done, total, percent } = projectProgress(p);
            const next = p.milestones?.find((m) => !m.completed);
            const late = p.status !== 'completed' && p.timeline?.end && new Date(p.timeline.end) < new Date();
            return (
              <button
                key={p._id}
                onClick={() => setModal({ id: p._id, initial: toForm(p) })}
                className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-white">{p.title}</span>
                    <span className="block truncate text-xs text-gray-500">{p.clientId?.name || 'Unknown client'}{p.clientId?.company ? ` · ${p.clientId.company}` : ''}</span>
                  </span>
                  <ProjectStatusBadge status={p.status} />
                </div>
                <div className="mt-5 w-full">
                  <ProgressBar percent={percent} label={total ? `${done}/${total} milestones` : 'No milestones yet'} />
                </div>
                <p className="mt-3 w-full truncate text-xs text-gray-500">
                  {p.status === 'completed' ? 'Delivered' : next ? `Next: ${next.title}` : 'Add milestones'}
                  {p.timeline?.end && <span className={late ? 'text-red-300' : ''}> · {late ? 'was due' : 'target'} {formatDate(p.timeline.end)}</span>}
                </p>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/10">
          <EmptyNote>
            {projects.length ? 'No projects match.' : <>No projects yet. Create one after the client signs, or <Link href="/admin/agreements" className="text-indigo-300">send an agreement</Link> first.</>}
          </EmptyNote>
        </div>
      )}

      <Modal open={Boolean(modal)} onClose={close} title={modal?.id ? 'Edit project' : 'New project'} wide>
        {modal && <ProjectForm key={modal.id || 'new'} initial={modal.initial} editing={modal.id} clients={clients} onSaved={saved} onCancel={close} onDelete={remove} />}
      </Modal>
    </>
  );
}
