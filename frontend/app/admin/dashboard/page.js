'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { btn, Spinner } from '../../../components/agreements/ui';
import { PageHeader, StatTile, Panel, PanelLink, EmptyNote } from '../../../components/admin/kit';
import { ProjectStatusBadge, ProgressBar, projectProgress } from '../../../components/portal/Rows';
import { formatINR, formatDate } from '../../../lib/agreements';

const get = (path, params) => api.get(path, { params }).then((r) => r.data).catch(() => null);

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Status colours are reserved and always come with a text label
const KIND = {
  overdue: { label: 'Overdue', dot: 'bg-[#dc3c3d]', text: 'text-red-300' },
  reply: { label: 'Reply', dot: 'bg-[#f18a59]', text: 'text-orange-300' },
  followup: { label: 'Follow up', dot: 'bg-[#fbb315]', text: 'text-amber-300' },
  sign: { label: 'Countersign', dot: 'bg-[#8b8cff]', text: 'text-indigo-200' },
};

function TodoRow({ kind, href, title, meta, right }) {
  const k = KIND[kind];
  return (
    <li>
      <Link href={href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.04]">
        <span className={`h-2 w-2 shrink-0 rounded-full ${k.dot}`} aria-hidden="true" />
        <span className={`w-[5.5rem] shrink-0 text-[11px] font-semibold uppercase tracking-wide sm:w-24 sm:text-xs ${k.text}`}>{k.label}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-white">{title}</span>
          {meta && <span className="block truncate text-xs text-gray-500">{meta}</span>}
        </span>
        {right && <span className="shrink-0 text-sm font-semibold tabular-nums text-white">{right}</span>}
      </Link>
    </li>
  );
}

const pctChange = (now, before) => (before > 0 ? Math.round(((now - before) / before) * 100) : null);

export default function AdminDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([get('/revenue'), get('/leads', { due: 1 }), get('/tickets'), get('/agreements'), get('/projects')]).then(
      ([revenue, leads, tickets, agreements, projects]) => alive && setData({ revenue, leads, tickets, agreements, projects })
    );
    return () => {
      alive = false;
    };
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const k = data.revenue?.kpis || {};
  const dueLeads = data.leads?.leads || [];
  const leadStats = data.leads?.stats || {};
  const needReply = (data.tickets?.tickets || []).filter((t) => t.status === 'open' || t.unreadByAdmin);
  const toCountersign = (data.agreements?.agreements || []).filter((a) => a.status === 'signed');
  const overdue = data.revenue?.topOverdue || [];
  const projects = (Array.isArray(data.projects) ? data.projects : []).filter((p) => p.status === 'in-progress' || p.status === 'inquiry');
  const change = pctChange(k.thisMonth || 0, k.lastMonthToDate || 0);

  const todo = [
    ...overdue.map((i) => ({ key: `o${i.id}`, kind: 'overdue', href: `/admin/invoices/view?id=${i.id}`, title: i.client, meta: `${i.number} · ${i.daysLate} day${i.daysLate === 1 ? '' : 's'} late`, right: formatINR(i.amount) })),
    ...needReply.map((t) => ({ key: `t${t._id}`, kind: 'reply', href: `/admin/support/view?id=${t._id}`, title: t.subject, meta: `${t.number} · ${t.clientName || t.clientDetails?.name || ''}`.replace(/ · $/, '') })),
    ...toCountersign.map((a) => ({ key: `a${a._id}`, kind: 'sign', href: `/admin/agreements/view?id=${a._id}`, title: a.title, meta: `${a.number} · signed by client`, right: a.total ? formatINR(a.total) : '' })),
    ...dueLeads.map((l) => ({ key: `l${l._id}`, kind: 'followup', href: `/admin/leads/view?id=${l._id}`, title: l.name || l.email || l.phone, meta: [l.service, l.phone].filter(Boolean).join(' · '), right: l.value ? formatINR(l.value) : '' })),
  ];

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${(user?.name || 'there').split(' ')[0]}`}
        text={todo.length ? `${todo.length} thing${todo.length > 1 ? 's' : ''} need${todo.length > 1 ? '' : 's'} your attention today.` : 'You are all caught up. Nice work.'}
      >
        <Link href="/admin/leads" className={btn.secondary}>+ Lead</Link>
        <Link href="/admin/agreements/edit" className={btn.secondary}>+ Agreement</Link>
        <Link href="/admin/invoices/edit" className={btn.primary}>+ Invoice</Link>
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile
          href="/admin/revenue"
          label="Collected this month"
          value={formatINR(k.thisMonth || 0)}
          note={change === null ? `${formatINR(k.collected || 0)} this financial year` : `${change >= 0 ? '▲' : '▼'} ${Math.abs(change)}% vs same days last month`}
        />
        <StatTile
          href="/admin/invoices"
          label="Outstanding"
          value={formatINR(k.outstanding || 0)}
          note={k.overdueCount ? `${formatINR(k.overdue)} overdue (${k.overdueCount})` : `${k.outstandingCount || 0} open invoice${k.outstandingCount === 1 ? '' : 's'}`}
          tone={k.overdueCount ? 'text-red-300' : ''}
        />
        <StatTile href="/admin/leads" label="Pipeline" value={formatINR(leadStats.pipelineValue ?? k.pipelineValue ?? 0)} note={`${k.openLeads ?? 0} open leads · ${leadStats.newThisMonth ?? 0} new this month`} />
        <StatTile href="/admin/projects" label="Active projects" value={projects.length} note={k.unbilledCount ? `${formatINR(k.unbilled)} signed work not invoiced` : 'All signed work is invoiced'} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="To do" action={todo.length > 0 && <span className="text-xs text-gray-500">{todo.length} item{todo.length > 1 ? 's' : ''}</span>} bodyClass="p-2">
          {todo.length ? (
            <ul>
              {todo.slice(0, 12).map(({ key, ...t }) => (
                <TodoRow key={key} {...t} />
              ))}
            </ul>
          ) : (
            <EmptyNote>Nothing waiting. Overdue payments, unanswered support requests, agreements to countersign and lead follow-ups show up here.</EmptyNote>
          )}
          {todo.length > 12 && <p className="px-3 pb-2 text-xs text-gray-500">+ {todo.length - 12} more</p>}
        </Panel>

        <div className="space-y-6">
          <Panel title="Due in the next 14 days" action={<PanelLink href="/admin/invoices">Invoices →</PanelLink>} bodyClass="p-2">
            {data.revenue?.upcoming?.length ? (
              <ul>
                {data.revenue.upcoming.map((i) => (
                  <li key={i.id}>
                    <Link href={`/admin/invoices/view?id=${i.id}`} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-white/[0.04]">
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-white">{i.client}</span>
                        <span className="block text-xs text-gray-500">{i.number} · due {formatDate(i.dueDate)}</span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-white">{formatINR(i.amount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No payments due soon.</EmptyNote>
            )}
          </Panel>

          <Panel title="Recent payments" action={<PanelLink href="/admin/revenue">Revenue →</PanelLink>} bodyClass="p-2">
            {data.revenue?.recentPayments?.length ? (
              <ul>
                {data.revenue.recentPayments.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/invoices/view?id=${p.invoiceId}`} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-white/[0.04]">
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-white">{p.client}</span>
                        <span className="block text-xs text-gray-500">{formatDate(p.paidAt)} · {p.invoiceNumber}</span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums text-emerald-300">+{formatINR(p.amount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyNote>No payments yet.</EmptyNote>
            )}
          </Panel>
        </div>
      </div>

      <Panel className="mt-6" title="Projects in progress" action={<PanelLink href="/admin/projects">All projects →</PanelLink>}>
        {projects.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.slice(0, 6).map((p) => {
              const { done, total, percent } = projectProgress(p);
              return (
                <Link key={p._id} href={`/admin/projects?edit=${p._id}`} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 transition-colors hover:border-white/20">
                  <div className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-white">{p.title}</span>
                      <span className="block truncate text-xs text-gray-500">{p.clientId?.name || 'Client'}{p.timeline?.end ? ` · target ${formatDate(p.timeline.end)}` : ''}</span>
                    </span>
                    <ProjectStatusBadge status={p.status} />
                  </div>
                  <div className="mt-4">
                    <ProgressBar percent={percent} label={total ? `${done}/${total} milestones` : 'No milestones yet'} />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyNote>No active projects.</EmptyNote>
        )}
      </Panel>
    </>
  );
}
