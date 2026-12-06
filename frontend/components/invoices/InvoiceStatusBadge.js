import { INVOICE_STATUS, displayStatus } from '../../lib/invoices';

export default function InvoiceStatusBadge({ invoice, className = '' }) {
  const meta = INVOICE_STATUS[displayStatus(invoice)] || INVOICE_STATUS.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${meta.tone} ${className}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
