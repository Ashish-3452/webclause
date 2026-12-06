// Shared helpers for invoices & payments

export const INVOICE_STATUS = {
  draft: { label: 'Draft', tone: 'bg-gray-500/15 text-gray-300 border-gray-500/30' },
  sent: { label: 'Unpaid', tone: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  partially_paid: { label: 'Partially paid', tone: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  overdue: { label: 'Overdue', tone: 'bg-red-500/15 text-red-300 border-red-500/30' },
  paid: { label: 'Paid', tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  cancelled: { label: 'Cancelled', tone: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30' },
};

export const OPEN_STATUSES = ['sent', 'partially_paid'];

export const METHOD_LABELS = {
  razorpay: 'Online (Razorpay)',
  upi: 'UPI',
  bank_transfer: 'Bank transfer',
  cash: 'Cash',
  cheque: 'Cheque',
  other: 'Other',
};

const DAY = 86400000;

export const amountDue = (inv) => Math.max(Math.round(((inv.total || 0) - (inv.amountPaid || 0)) * 100) / 100, 0);

export const isOverdue = (inv) =>
  OPEN_STATUSES.includes(inv.status) && inv.dueDate && new Date(inv.dueDate).getTime() + DAY < Date.now();

// "overdue" is derived, not stored
export const displayStatus = (inv) => (isOverdue(inv) ? 'overdue' : inv.status);

export const dueLabel = (inv) => {
  if (!inv.dueDate || !OPEN_STATUSES.includes(inv.status)) return '';
  const days = Math.ceil((new Date(inv.dueDate).setHours(23, 59, 59) - Date.now()) / DAY);
  if (days < 0) return `${-days} day${days === -1 ? '' : 's'} overdue`;
  if (days === 0) return 'Due today';
  return `Due in ${days} day${days === 1 ? '' : 's'}`;
};
