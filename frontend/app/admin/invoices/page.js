'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api from '../../../utils/api';
import InvoiceStatusBadge from '../../../components/invoices/InvoiceStatusBadge';
import { btn, input, card, Spinner, Toast } from '../../../components/agreements/ui';
import { formatINR, formatDate, apiError } from '../../../lib/agreements';
import { displayStatus, amountDue, dueLabel } from '../../../lib/invoices';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unpaid', label: 'Unpaid', match: (s) => ['sent', 'partially_paid', 'overdue'].includes(s) },
  { key: 'overdue', label: 'Overdue', match: (s) => s === 'overdue' },
  { key: 'paid', label: 'Paid', match: (s) => s === 'paid' },
  { key: 'draft', label: 'Drafts', match: (s) => s === 'draft' },
  { key: 'cancelled', label: 'Cancelled', match: (s) => s === 'cancelled' },
];

export default function AdminInvoices() {
  const router = useRouter();
  const [data, setData] = useState({ invoices: [], stats: {}, payment: {} });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api
      .get('/invoices')
      .then((res) => setData(res.data))
      .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load invoices') }))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const f = FILTERS.find((x) => x.key === filter);
    const q = search.trim().toLowerCase();
    return data.invoices.filter((i) => {
      if (f?.match && !f.match(displayStatus(i))) return false;
      if (!q) return true;
      return [i.number, i.title, i.clientDetails?.name, i.clientDetails?.company, i.agreementId?.number].filter(Boolean).some((v) => v.toLowerCase().includes(q));
    });
  }, [data.invoices, filter, search]);

  const s = data.stats || {};
  const cards = [
    { label: 'Outstanding', value: formatINR(s.outstanding), sub: `${s.outstandingCount || 0} unpaid invoice(s)`, accent: 'from-blue-400 to-indigo-500', f: 'unpaid' },
    { label: 'Overdue', value: formatINR(s.overdue), sub: `${s.overdueCount || 0} need a reminder`, accent: 'from-red-400 to-orange-500', f: 'overdue' },
    { label: 'Collected this month', value: formatINR(s.collectedThisMonth), sub: new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' }), accent: 'from-emerald-400 to-teal-500' },
    { label: 'Collected all-time', value: formatINR(s.collectedTotal), sub: `${s.drafts || 0} draft(s)`, accent: 'from-[#1d7bff] to-[#7b2ff7]', f: 'paid' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices & Payments</h1>
          <p className="text-gray-400 text-sm mt-1">Milestone invoices are raised from agreements. Use a manual invoice for extra work, hosting or AMC renewals.</p>
        </div>
        <Link href="/admin/invoices/edit" className={btn.primary}>+ New invoice</Link>
      </div>

      {!loading && !data.payment?.online && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100/90">
          <b className="text-amber-300">Online payments are off.</b> Add <code className="text-amber-200">RAZORPAY_KEY_ID</code> and <code className="text-amber-200">RAZORPAY_KEY_SECRET</code> in .env to enable &quot;Pay now&quot;.
          Until then, clients see your UPI / bank details{!data.payment?.upiId && !data.payment?.bankDetails && <> (set <code className="text-amber-200">AGENCY_UPI_ID</code> / <code className="text-amber-200">AGENCY_BANK_DETAILS</code>)</>} and you record payments manually.
        </div>
      )}
      {data.payment?.online && data.payment?.testMode && (
        <div className="mb-6 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-200">Razorpay is in <b>TEST mode</b>. No real money is collected. Switch to live keys after testing.</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <button key={c.label} disabled={!c.f} onClick={() => c.f && setFilter(c.f)} className={`${card} relative overflow-hidden p-5 text-left transition-all enabled:hover:border-white/20 enabled:hover:-translate-y-0.5 disabled:cursor-default`}>
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${c.accent}`} />
            <p className="text-xs uppercase tracking-wider text-gray-400">{c.label}</p>
            <p className="text-2xl font-bold mt-2 tabular-nums">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.sub}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mb-1">
          {FILTERS.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all ${filter === f.key ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40' : 'text-gray-400 border-white/10 hover:text-white hover:border-white/20'}`}>
              {f.label}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Search number, client, agreement…" value={search} onChange={(e) => setSearch(e.target.value)} className={`${input} lg:max-w-sm lg:ml-auto`} />
      </div>

      <div className={`${card} overflow-hidden`}>
        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 px-6">
            <p className="text-3xl mb-3">🧾</p>
            <p className="font-semibold">{data.invoices.length ? 'No invoices in this view' : 'No invoices yet'}</p>
            <p className="text-sm text-gray-500 mt-1">When a client signs an agreement, the advance invoice is created automatically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-gray-500 border-b border-white/10">
                  <th className="px-5 py-3 font-medium">Invoice</th>
                  <th className="px-5 py-3 font-medium">Client</th>
                  <th className="px-5 py-3 font-medium text-right">Total</th>
                  <th className="px-5 py-3 font-medium text-right">Balance</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((i) => (
                  <tr key={i._id} onClick={() => router.push(`/admin/invoices/view?id=${i._id}`)} className="hover:bg-white/[0.03] cursor-pointer transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs text-gray-300">{i.number}</p>
                      <p className="text-gray-400 text-xs mt-0.5 max-w-xs truncate">{i.title}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-gray-200">{i.clientDetails?.name}</p>
                      <p className="text-xs text-gray-500">{i.clientDetails?.company}</p>
                    </td>
                    <td className="px-5 py-4 text-right tabular-nums">{formatINR(i.total)}</td>
                    <td className={`px-5 py-4 text-right tabular-nums font-medium ${amountDue(i) > 0 && i.status !== 'cancelled' ? 'text-white' : 'text-gray-500'}`}>{i.status === 'cancelled' ? '—' : formatINR(amountDue(i))}</td>
                    <td className="px-5 py-4"><InvoiceStatusBadge invoice={i} /></td>
                    <td className="px-5 py-4 text-xs whitespace-nowrap">
                      <p className="text-gray-400">{formatDate(i.dueDate)}</p>
                      <p className={displayStatus(i) === 'overdue' ? 'text-red-400' : 'text-gray-500'}>{dueLabel(i)}</p>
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
