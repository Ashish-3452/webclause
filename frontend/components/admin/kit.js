'use client';

import Link from 'next/link';

// Building blocks shared by admin pages (dark brand surface, same language as the client portal)

export function PageHeader({ title, text, eyebrow, children }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-sm text-gray-500">{eyebrow}</div>}
        <h1 className="text-2xl sm:text-[1.7rem] font-bold tracking-tight text-white">{title}</h1>
        {text && <p className="mt-1 text-sm text-gray-400">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function StatTile({ label, value, note, href, tone = '' }) {
  const body = (
    <>
      <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
      <p className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${tone || 'text-white'}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </>
  );
  const cls = 'block rounded-2xl border border-white/10 bg-white/[0.03] p-5';
  return href ? (
    <Link href={href} className={`${cls} transition-colors hover:border-white/20 hover:bg-white/[0.05]`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Panel({ title, action, children, className = '', bodyClass = 'p-5' }) {
  return (
    <section className={`rounded-2xl border border-white/10 bg-white/[0.03] ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <h2 className="font-semibold text-white">{title}</h2>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  );
}

export function PanelLink({ href, children }) {
  return (
    <Link href={href} className="text-xs font-medium text-indigo-300 hover:text-white">
      {children}
    </Link>
  );
}

export function EmptyNote({ children }) {
  return <p className="px-1 py-6 text-center text-sm text-gray-500">{children}</p>;
}

/** Table styles shared by admin lists */
export const table = {
  wrap: 'overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.03]',
  table: 'w-full text-left text-sm',
  head: 'border-b border-white/[0.07] text-xs uppercase tracking-wider text-gray-500',
  th: 'px-4 py-3 font-medium whitespace-nowrap',
  row: 'border-b border-white/[0.05] last:border-0 hover:bg-white/[0.03] transition-colors',
  td: 'px-4 py-3 align-middle',
};

export function Badge({ children, tone = 'gray' }) {
  const tones = {
    gray: 'bg-gray-500/15 text-gray-300 border-gray-500/30',
    brand: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30',
    green: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    red: 'bg-red-500/15 text-red-300 border-red-500/30',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.gray}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
