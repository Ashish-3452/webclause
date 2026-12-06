import { STATUS_META } from '../../lib/agreements';

export default function StatusBadge({ status, className = '' }) {
  const meta = STATUS_META[status] || STATUS_META.draft;
  return (
    <span
      title={meta.hint}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${meta.tone} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
