'use client';

import Link from 'next/link';
import StatusBadge from '../agreements/StatusBadge';
import InvoiceStatusBadge from '../invoices/InvoiceStatusBadge';
import { formatINR, formatDate, AWAITING_CLIENT } from '../../lib/agreements';
import { OPEN_STATUSES, amountDue, dueLabel, displayStatus } from '../../lib/invoices';

export const PROJECT_STATUS = {
  inquiry: { label: 'Planning', tone: 'bg-gray-500/15 text-gray-300 border-gray-500/30' },
  'in-progress': { label: 'In progress', tone: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30' },
  'on-hold': { label: 'On hold', tone: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  completed: { label: 'Completed', tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
};

export const projectProgress = (p) => {
  const total = p.milestones?.length || 0;
  const done = p.milestones?.filter((m) => m.completed).length || 0;
  if (p.status === 'completed') return { total, done: total, percent: 100 };
  return { total, done, percent: total ? Math.round((done / total) * 100) : 0 };
};

export function ProjectStatusBadge({ status }) {
  const meta = PROJECT_STATUS[status] || PROJECT_STATUS.inquiry;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${meta.tone}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function ProgressBar({ percent, label }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-gray-400">
        <span>{label}</span>
        <span className="font-medium text-gray-200 tabular-nums">{percent}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/[0.07]" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-2 rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] transition-all duration-700" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function ProjectCard({ project }) {
  const { total, done, percent } = projectProgress(project);
  const next = project.milestones?.find((m) => !m.completed);
  return (
    <Link
      href={`/dashboard/projects/view?id=${project._id}`}
      className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-all hover:border-white/20 hover:bg-white/[0.05]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-white leading-snug">{project.title}</h3>
        <ProjectStatusBadge status={project.status} />
      </div>
      {project.description && <p className="mt-2 line-clamp-2 text-sm text-gray-400">{project.description}</p>}
      <div className="mt-auto pt-5">
        <ProgressBar percent={percent} label={total ? `${done} of ${total} milestones` : 'Progress'} />
        <p className="mt-3 truncate text-xs text-gray-500">
          {project.status === 'completed' ? 'Delivered' : next ? `Next: ${next.title}` : project.timeline?.end ? `Target ${formatDate(project.timeline.end)}` : 'Milestones will appear here'}
        </p>
      </div>
    </Link>
  );
}

const rowBase = 'group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border p-4 sm:p-5 transition-all';
const rowTone = (highlight) => (highlight ? 'border-indigo-400/30 bg-indigo-500/[0.07] hover:border-indigo-400/60' : 'border-white/10 bg-white/[0.03] hover:border-white/20');
const actionPill = 'shrink-0 self-start sm:self-auto rounded-full px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/20';
const actionLink = 'shrink-0 text-sm font-medium text-indigo-300 group-hover:text-white transition-colors';

export function InvoiceRow({ invoice: inv }) {
  const open = OPEN_STATUSES.includes(inv.status) && amountDue(inv) > 0;
  return (
    <Link href={`/dashboard/invoices/view?id=${inv._id}`} className={`${rowBase} ${rowTone(open)}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-white">{inv.title || inv.number}</h3>
          <InvoiceStatusBadge invoice={inv} />
        </div>
        <p className="mt-1 text-xs text-gray-400">
          <span className="font-mono">{inv.number}</span> · <span className="text-gray-200">{formatINR(inv.total)}</span>
          {open ? (
            <span className={displayStatus(inv) === 'overdue' ? 'text-red-300' : ''}> · {dueLabel(inv)}</span>
          ) : inv.paidAt ? (
            ` · Paid ${formatDate(inv.paidAt)}`
          ) : (
            ''
          )}
        </p>
      </div>
      <span className={open ? actionPill : actionLink}>{open ? `Pay ${formatINR(amountDue(inv))}` : inv.status === 'paid' ? 'Receipt →' : 'View →'}</span>
    </Link>
  );
}

export function AgreementRow({ agreement: a }) {
  const pending = AWAITING_CLIENT.includes(a.status);
  return (
    <Link href={`/dashboard/agreements/view?id=${a._id}`} className={`${rowBase} ${rowTone(pending)}`}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-semibold text-white">{a.title}</h3>
          <StatusBadge status={a.status} />
        </div>
        <p className="mt-1 text-xs text-gray-400">
          {a.number && <span className="font-mono">{a.number} · </span>}
          {a.total > 0 && <span className="text-gray-200">{formatINR(a.total)} · </span>}
          {pending && a.validUntil ? `Valid until ${formatDate(a.validUntil)}` : `Updated ${formatDate(a.updatedAt || a.createdAt)}`}
        </p>
      </div>
      <span className={pending ? actionPill : actionLink}>{pending ? 'Review & sign' : 'View →'}</span>
    </Link>
  );
}

/** Loads one portal list; returns null while loading */
export const fetchList = async (api, path, pick) => {
  try {
    const r = await api.get(path);
    const data = pick ? pick(r.data) : r.data;
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};
