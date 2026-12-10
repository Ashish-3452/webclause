'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { btn, card, Spinner, Toast } from '../../../components/agreements/ui';
import { formatINR, formatDate, apiError } from '../../../lib/agreements';

// Chart colours, validated against the admin surface (#111318): series blue + fixed status steps.
const SERIES = '#338ced';
const STATUS = { good: '#0aac23', warning: '#fbb315', serious: '#f18a59', critical: '#dc3c3d' };
const AGEING_COLORS = [SERIES, STATUS.warning, STATUS.serious, STATUS.critical, STATUS.critical];

const METHOD_LABELS = { razorpay: 'Razorpay (online)', upi: 'UPI', bank_transfer: 'Bank transfer', cash: 'Cash', cheque: 'Cheque', other: 'Other' };

// Short Indian-style amounts for axes and tiles: ₹1.2L, ₹3.4Cr
const shortINR = (n) => {
  const v = Number(n) || 0;
  if (v >= 1e7) return `₹${+(v / 1e7).toFixed(2)}Cr`;
  if (v >= 1e5) return `₹${+(v / 1e5).toFixed(2)}L`;
  if (v >= 1e3) return `₹${+(v / 1e3).toFixed(1)}K`;
  return `₹${Math.round(v)}`;
};

const niceMax = (v) => {
  if (v <= 0) return 1000;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
};

const waLink = (phone, text) => {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length < 10) return null;
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}`;
};

function Kpi({ label, value, sub, tone, href }) {
  const body = (
    <>
      <p className="text-xs font-medium text-gray-400">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-white tabular-nums">{value}</p>
      {sub && <p className={`mt-1 text-xs ${tone === 'bad' ? 'text-red-300' : tone === 'good' ? 'text-emerald-300' : 'text-gray-500'}`}>{sub}</p>}
    </>
  );
  return href ? (
    <Link href={href} className={`${card} p-5 block hover:border-white/20 transition-colors`}>{body}</Link>
  ) : (
    <div className={`${card} p-5`}>{body}</div>
  );
}

function Section({ title, action, children, className = '' }) {
  return (
    <section className={`${card} p-5 sm:p-6 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="font-semibold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const Empty = ({ children }) => <p className="py-6 text-center text-sm text-gray-500">{children}</p>;

// Monthly collections: one series, thin bars from a shared baseline, hover tooltip per month.
function MonthlyChart({ months }) {
  const [hover, setHover] = useState(null);
  const max = niceMax(Math.max(...months.map((m) => Math.max(m.collected, m.invoiced)), 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const H = 220;
  const nowKey = new Date().toISOString().slice(0, 7);
  const total = months.reduce((s, m) => s + m.collected, 0);

  return (
    <div>
      <div className="relative" style={{ height: H + 28 }}>
        {/* grid + y axis */}
        {ticks.map((t) => (
          <div key={t} className="absolute left-0 right-0 flex items-center gap-2" style={{ bottom: 28 + (t / max) * H - 6 }}>
            <span className="w-12 shrink-0 text-right text-[11px] tabular-nums text-gray-500">{shortINR(t)}</span>
            <span className={`h-px flex-1 ${t === 0 ? 'bg-white/20' : 'bg-white/[0.06]'}`} />
          </div>
        ))}
        {/* bars */}
        <div className="absolute left-14 right-0 top-0 flex" style={{ bottom: 0 }}>
          {months.map((m, i) => {
            const h = (m.collected / max) * H;
            const active = hover === i;
            return (
              <button
                key={m.key}
                type="button"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${m.label} ${m.year}: collected ${formatINR(m.collected)}, invoiced ${formatINR(m.invoiced)}`}
                className="relative flex-1 h-full flex flex-col justify-end items-center outline-none"
              >
                {active && <span className="absolute inset-x-0.5 top-0 rounded-md bg-white/[0.04]" style={{ bottom: 28 }} />}
                <span
                  className="relative w-[calc(100%-4px)] max-w-[24px] rounded-t-[4px] transition-opacity"
                  style={{ height: Math.max(h, m.collected > 0 ? 2 : 0), background: SERIES, opacity: m.future ? 0 : hover === null || active ? 1 : 0.55 }}
                />
                <span className={`mt-2 h-5 text-[11px] ${m.key === nowKey ? 'font-semibold text-white' : 'text-gray-500'}`}>{m.label}</span>
              </button>
            );
          })}
          {/* tooltip */}
          {hover !== null && (
            <div
              className="pointer-events-none absolute z-20 top-0 w-48 rounded-xl border border-white/10 bg-[#0a0b12]/95 p-3 text-xs shadow-xl"
              style={{ left: `${((hover + 0.5) / 12) * 100}%`, transform: hover > 8 ? 'translateX(-100%)' : hover > 2 ? 'translateX(-50%)' : 'none' }}
            >
              <p className="font-semibold text-white">{months[hover].label} {months[hover].year}</p>
              <p className="mt-2 flex justify-between gap-3 text-gray-300">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-sm" style={{ background: SERIES }} />Collected</span>
                <span className="tabular-nums font-semibold text-white">{formatINR(months[hover].collected)}</span>
              </p>
              <p className="mt-1 flex justify-between gap-3 text-gray-400">
                <span>Invoiced</span>
                <span className="tabular-nums">{formatINR(months[hover].invoiced)}</span>
              </p>
            </div>
          )}
        </div>
      </div>
      {total === 0 && <p className="mt-2 text-center text-sm text-gray-500">No payments recorded in this financial year yet.</p>}
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-gray-500 hover:text-gray-300">Show as table</summary>
        <table className="mt-3 w-full text-xs">
          <thead><tr className="text-left text-gray-500"><th className="py-1.5 font-medium">Month</th><th className="py-1.5 font-medium text-right">Invoiced</th><th className="py-1.5 font-medium text-right">Collected</th></tr></thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.key} className="border-t border-white/5 text-gray-300">
                <td className="py-1.5">{m.label} {m.year}</td>
                <td className="py-1.5 text-right tabular-nums">{formatINR(m.invoiced)}</td>
                <td className="py-1.5 text-right tabular-nums">{formatINR(m.collected)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

// A labelled horizontal bar row: the text carries the meaning, the bar shows the share.
function BarRow({ label, value, share, color, sub }) {
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-gray-300">{label}{sub && <span className="ml-1.5 text-xs text-gray-500">{sub}</span>}</span>
        <span className="tabular-nums font-medium text-white">{value}</span>
      </div>
      <div className="mt-1.5 h-2 rounded-full bg-white/[0.05] overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${Math.max(share * 100, share > 0 ? 2 : 0)}%`, background: color }} />
      </div>
    </li>
  );
}

export default function RevenueDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchYear = useCallback(
    (year) =>
      api
        .get('/revenue', { params: year ? { fy: year } : {} })
        .then((res) => setData(res.data))
        .catch((err) => setToast({ type: 'error', message: apiError(err, 'Could not load revenue') }))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => { fetchYear(); }, [fetchYear]);

  const changeYear = (year) => {
    setLoading(true);
    fetchYear(year);
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get('/revenue/payments.csv', { params: { fy: data.fy }, responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `webclause-payments-${data.fyLabel.replace(/\s/g, '-')}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setToast({ type: 'error', message: apiError(err, 'Could not export payments') });
    } finally {
      setExporting(false);
    }
  };

  if (!data) {
    return <div className="flex justify-center py-24">{loading ? <Spinner /> : <Toast toast={toast} onClose={() => setToast(null)} />}</div>;
  }

  const k = data.kpis;
  const mtdChange = k.lastMonthToDate > 0 ? Math.round(((k.thisMonth - k.lastMonthToDate) / k.lastMonthToDate) * 100) : null;
  const ageTotal = data.ageing.reduce((s, a) => s + a.amount, 0);
  const methodTotal = data.byMethod.reduce((s, m) => s + m.amount, 0);
  const clientMax = Math.max(...data.topClients.map((c) => c.amount), 1);

  return (
    <div className="max-w-7xl mx-auto">
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Revenue</h1>
          <p className="text-gray-400 text-sm mt-1">Money collected, money owed and work signed but not yet billed.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="fy">Financial year</label>
          <select
            id="fy"
            value={data.fy}
            onChange={(e) => changeYear(e.target.value)}
            className="rounded-xl bg-gray-950/60 border border-white/10 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500/60"
          >
            {data.years.map((y) => <option key={y.fy} value={y.fy}>{y.label}</option>)}
          </select>
          <button type="button" onClick={exportCsv} disabled={exporting} className={btn.secondary}>
            {exporting ? 'Exporting…' : 'Export payments (CSV)'}
          </button>
        </div>
      </div>

      <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
        {/* KPI tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <Kpi label={`Collected · ${data.fyLabel}`} value={shortINR(k.collected)} sub={`${k.paymentsCount} payment(s) · invoiced ${shortINR(k.invoiced)}`} />
          <Kpi
            label="Collected this month"
            value={shortINR(k.thisMonth)}
            sub={mtdChange === null ? `Last month ${shortINR(k.lastMonth)}` : `${mtdChange >= 0 ? '▲' : '▼'} ${Math.abs(mtdChange)}% vs same days last month`}
            tone={mtdChange === null ? null : mtdChange >= 0 ? 'good' : 'bad'}
          />
          <Kpi label="Outstanding" value={shortINR(k.outstanding)} sub={`${k.outstandingCount} unpaid invoice(s)`} href="/admin/invoices" />
          <Kpi label="Overdue" value={shortINR(k.overdue)} sub={k.overdueCount ? `⚠ ${k.overdueCount} invoice(s) past due` : 'Nothing overdue'} tone={k.overdueCount ? 'bad' : 'good'} href="/admin/invoices" />
          <Kpi label="Signed, not invoiced" value={shortINR(k.unbilled)} sub={`${k.unbilledCount} agreement(s) with pending milestones`} href="/admin/agreements" />
          <Kpi label="Sales pipeline" value={shortINR(k.pipelineValue)} sub={`${k.openLeads} open lead(s)`} href="/admin/leads" />
        </div>

        {/* Monthly chart */}
        <Section title={`Collections by month · ${data.fyLabel}`} className="mt-6">
          <MonthlyChart months={data.months} />
        </Section>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Section title="Receivables ageing" action={<span className="text-xs text-gray-500">as of today</span>}>
            {ageTotal === 0 ? (
              <Empty>No unpaid invoices. Everything is collected.</Empty>
            ) : (
              <ul className="space-y-4">
                {data.ageing.map((a, i) => (
                  <BarRow key={a.label} label={a.label} sub={a.count ? `${a.count} invoice(s)` : ''} value={formatINR(a.amount)} share={a.amount / ageTotal} color={AGEING_COLORS[i]} />
                ))}
              </ul>
            )}
          </Section>

          <Section title={`How clients paid · ${data.fyLabel}`}>
            {methodTotal === 0 ? (
              <Empty>No payments in this year yet.</Empty>
            ) : (
              <ul className="space-y-4">
                {data.byMethod.map((m) => (
                  <BarRow key={m.method} label={METHOD_LABELS[m.method] || m.method} sub={`${Math.round((m.amount / methodTotal) * 100)}%`} value={formatINR(m.amount)} share={m.amount / methodTotal} color={SERIES} />
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Section title="Overdue: follow up today">
            {data.topOverdue.length === 0 ? (
              <Empty>No overdue invoices.</Empty>
            ) : (
              <ul className="divide-y divide-white/5">
                {data.topOverdue.map((i) => {
                  const wa = waLink(i.phone, `Hello ${i.client}, a gentle reminder that invoice ${i.number} for ${formatINR(i.amount)} is pending. You can pay online from your WebClause dashboard. Thank you!`);
                  return (
                    <li key={i.id} className="flex items-center gap-3 py-3">
                      <Link href={`/admin/invoices/view?id=${i.id}`} className="min-w-0 flex-1 group">
                        <p className="truncate text-sm font-medium text-white group-hover:underline">{i.client}</p>
                        <p className="text-xs text-red-300">⚠ {i.number} · {i.daysLate} day(s) late</p>
                      </Link>
                      <span className="tabular-nums text-sm font-semibold text-white">{formatINR(i.amount)}</span>
                      {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={btn.ghost} title="Send a WhatsApp reminder">WhatsApp</a>}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          <Section title="Due in the next 14 days">
            {data.upcoming.length === 0 ? (
              <Empty>Nothing due in the next two weeks.</Empty>
            ) : (
              <ul className="divide-y divide-white/5">
                {data.upcoming.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/invoices/view?id=${i.id}`} className="flex items-center gap-3 py-3 group">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white group-hover:underline">{i.client}</span>
                        <span className="block text-xs text-gray-500">{i.number} · due {formatDate(i.dueDate)}</span>
                      </span>
                      <span className="tabular-nums text-sm font-semibold text-white">{formatINR(i.amount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Section title={`Top clients · ${data.fyLabel}`}>
            {data.topClients.length === 0 ? (
              <Empty>No payments in this year yet.</Empty>
            ) : (
              <ul className="space-y-4">
                {data.topClients.map((c) => (
                  <BarRow key={c.clientId || c.client} label={c.client} sub={`${c.payments} payment(s)`} value={formatINR(c.amount)} share={c.amount / clientMax} color={SERIES} />
                ))}
              </ul>
            )}
          </Section>

          <Section title="Signed work not yet invoiced" action={<Link href="/admin/agreements" className={btn.ghost}>All agreements</Link>}>
            {data.unbilled.length === 0 ? (
              <Empty>Every signed milestone has been invoiced.</Empty>
            ) : (
              <ul className="divide-y divide-white/5">
                {data.unbilled.map((a) => (
                  <li key={a.id}>
                    <Link href={`/admin/agreements/view?id=${a.id}`} className="flex items-center gap-3 py-3 group">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-white group-hover:underline">{a.client || a.title}</span>
                        <span className="block truncate text-xs text-gray-500">{a.number} · {a.title}</span>
                      </span>
                      <span className="tabular-nums text-sm font-semibold text-white">{formatINR(a.amount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <Section title="Recent payments" className="mt-6" action={<Link href="/admin/invoices" className={btn.ghost}>All invoices</Link>}>
          {data.recentPayments.length === 0 ? (
            <Empty>No payments recorded yet.</Empty>
          ) : (
            <div className="overflow-x-auto -mx-2">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500">
                    <th className="px-2 py-2 font-medium">Date</th>
                    <th className="px-2 py-2 font-medium">Client</th>
                    <th className="px-2 py-2 font-medium">Invoice</th>
                    <th className="px-2 py-2 font-medium">Method</th>
                    <th className="px-2 py-2 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentPayments.map((p) => (
                    <tr key={p.id} className="border-t border-white/5 text-gray-300">
                      <td className="px-2 py-2.5 whitespace-nowrap">{formatDate(p.paidAt)}</td>
                      <td className="px-2 py-2.5 text-white">{p.client}</td>
                      <td className="px-2 py-2.5"><Link href={`/admin/invoices/view?id=${p.invoiceId}`} className="hover:underline">{p.invoiceNumber}</Link></td>
                      <td className="px-2 py-2.5">{METHOD_LABELS[p.method] || p.method}</td>
                      <td className="px-2 py-2.5 text-right tabular-nums font-semibold text-white">{formatINR(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>

        {/* Small facts */}
        <div className="mt-6 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className={`${card} p-4`}><p className="text-xs text-gray-500">GST on invoices · {data.fyLabel}</p><p className="mt-1 font-semibold text-white tabular-nums">{formatINR(k.gst)}</p></div>
          <div className={`${card} p-4`}><p className="text-xs text-gray-500">Average days to get paid</p><p className="mt-1 font-semibold text-white">{k.avgDaysToPay === null ? '—' : `${k.avgDaysToPay} day(s)`}</p></div>
          <div className={`${card} p-4`}><p className="text-xs text-gray-500">Leads won · win rate</p><p className="mt-1 font-semibold text-white">{k.wonLeads} won{k.winRate === null ? '' : ` · ${k.winRate}%`}</p></div>
        </div>
      </div>
    </div>
  );
}
