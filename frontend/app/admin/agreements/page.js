'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../../../utils/api';
import StatusBadge from '../../../components/agreements/StatusBadge';
import { btn, input, card, Spinner, Toast } from '../../../components/agreements/ui';
import { formatINR, formatDate, apiError, EDITABLE_STATUSES } from '../../../lib/agreements';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'action', label: 'Needs action', statuses: ['changes_requested', 'signed'] },
  { key: 'draft', label: 'Drafts', statuses: ['draft'] },
  { key: 'awaiting', label: 'Awaiting client', statuses: ['sent', 'viewed'] },
  { key: 'active', label: 'Active', statuses: ['active'] },
  { key: 'completed', label: 'Completed', statuses: ['completed'] },
  { key: 'closed', label: 'Closed', statuses: ['declined', 'expired', 'cancelled'] },
];

export default function AdminAgreements() {
  const router = useRouter();
  const [data, setData] = useState({ agreements: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api
      .get('/agreements')
      .then((res) => setData(Array.isArray(res.data) ? { agreements: res.data, stats: {} } : res.data))
      .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load agreements') }))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const c = {};
    FILTERS.forEach((f) => {
      c[f.key] = f.statuses ? data.agreements.filter((a) => f.statuses.includes(a.status)).length : data.agreements.length;
    });
    return c;
  }, [data.agreements]);

  const filtered = useMemo(() => {
    const f = FILTERS.find((x) => x.key === filter);
    const q = search.trim().toLowerCase();
    return data.agreements.filter((a) => {
      if (f?.statuses && !f.statuses.includes(a.status)) return false;
      if (!q) return true;
      return [a.title, a.number, a.clientId?.name, a.clientId?.email, a.clientDetails?.company, a.projectId?.title]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [data.agreements, filter, search]);

  const s = data.stats || {};
  const statCards = [
    { label: 'Needs your action', value: s.needsAction ?? 0, sub: 'Countersign or review changes', accent: 'from-amber-400 to-orange-500', onClick: () => setFilter('action') },
    { label: 'Awaiting client', value: s.awaitingClient ?? 0, sub: `${formatINR(s.pipelineValue)} in pipeline`, accent: 'from-blue-400 to-indigo-500', onClick: () => setFilter('awaiting') },
    { label: 'Active contracts', value: s.active ?? 0, sub: 'Signed by both parties', accent: 'from-emerald-400 to-teal-500', onClick: () => setFilter('active') },
    { label: 'Contracted value', value: formatINR(s.contractedValue), sub: 'Signed + active + completed', accent: 'from-[#1d7bff] to-[#7b2ff7]' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Agreements</h1>
          <p className="text-gray-400 text-sm mt-1">Create, send and e-sign client contracts. Every step is tracked.</p>
        </div>
        <Link href="/admin/agreements/edit" className={btn.primary}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          New agreement
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {statCards.map((c) => (
          <button
            key={c.label}
            onClick={c.onClick}
            disabled={!c.onClick}
            className={`${card} relative overflow-hidden p-5 text-left transition-all enabled:hover:border-white/20 enabled:hover:-translate-y-0.5 disabled:cursor-default`}
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${c.accent}`} />
            <p className="text-xs uppercase tracking-wider text-gray-400">{c.label}</p>
            <p className="text-2xl font-bold mt-2">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.sub}</p>
          </button>
        ))}
      </div>

      {/* Filters + search */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all ${
                filter === f.key ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40' : 'text-gray-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              {f.label}
              <span className="ml-1.5 text-[10px] opacity-70">{counts[f.key]}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search by title, number, client or project…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${input} lg:max-w-sm lg:ml-auto`}
        />
      </div>

      {/* List */}
      <div className={`${card} overflow-hidden`}>
        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 px-6">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-2xl mb-4">📄</div>
            <p className="font-semibold">{data.agreements.length ? 'No agreements match this view' : 'No agreements yet'}</p>
            <p className="text-sm text-gray-500 mt-1 mb-6">Start from a ready-made template. It takes about 2 minutes.</p>
            {!data.agreements.length && <Link href="/admin/agreements/edit" className={btn.primary}>Create your first agreement</Link>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 border-b border-white/10">
                  <th className="px-5 py-3 font-medium">Agreement</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium text-right">Value</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Updated</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((a) => (
                  <tr
                    key={a._id}
                    onClick={() => router.push(`/admin/agreements/view?id=${a._id}`)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{a.title}</p>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">
                        {a.number || 'Legacy'}
                        {a.version > 1 && <span className="ml-1.5 text-amber-400">v{a.version}</span>}
                        {a.projectId?.title && <span className="font-sans"> · {a.projectId.title}</span>}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-200">{a.clientDetails?.name || a.clientId?.name || '—'}</p>
                      <p className="text-xs text-gray-500">{a.clientDetails?.company || a.clientId?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-right font-medium tabular-nums">{a.total ? formatINR(a.total) : '—'}</td>
                    <td className="px-5 py-4"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">{formatDate(a.updatedAt || a.createdAt)}</td>
                    <td className="px-5 py-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      {EDITABLE_STATUSES.includes(a.status) && (
                        <Link href={`/admin/agreements/edit?id=${a._id}`} className={btn.ghost}>Edit</Link>
                      )}
                      <Link href={`/admin/agreements/view?id=${a._id}`} className={btn.ghost}>Open →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
