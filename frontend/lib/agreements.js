// Shared helpers for the agreement system (admin + client portal)

export const STATUS_META = {
  draft: { label: 'Draft', tone: 'bg-gray-500/15 text-gray-300 border-gray-500/30', hint: 'Not yet sent to the client' },
  sent: { label: 'Sent', tone: 'bg-blue-500/15 text-blue-300 border-blue-500/30', hint: 'Waiting for the client to open it' },
  viewed: { label: 'Viewed', tone: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30', hint: 'Client opened it, not signed yet' },
  changes_requested: { label: 'Changes requested', tone: 'bg-amber-500/15 text-amber-300 border-amber-500/30', hint: 'Client asked for edits' },
  signed: { label: 'Signed by client', tone: 'bg-teal-500/15 text-teal-300 border-teal-500/30', hint: 'Waiting for agency countersignature' },
  active: { label: 'Active', tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', hint: 'Signed by both parties' },
  completed: { label: 'Completed', tone: 'bg-purple-500/15 text-purple-300 border-purple-500/30', hint: 'Work delivered and closed' },
  declined: { label: 'Declined', tone: 'bg-red-500/15 text-red-300 border-red-500/30', hint: 'Client declined' },
  expired: { label: 'Expired', tone: 'bg-orange-500/15 text-orange-300 border-orange-500/30', hint: 'Offer validity passed' },
  cancelled: { label: 'Cancelled', tone: 'bg-zinc-500/15 text-zinc-400 border-zinc-500/30', hint: 'Cancelled by agency' },
};

export const EDITABLE_STATUSES = ['draft', 'changes_requested'];
export const AWAITING_CLIENT = ['sent', 'viewed'];
export const LOCKED_STATUSES = ['signed', 'active', 'completed'];

export const EVENT_LABELS = {
  created: 'Agreement created',
  edited: 'Edited',
  sent: 'Sent to client',
  resent: 'Re-sent to client',
  viewed: 'Opened by client',
  changes_requested: 'Client requested changes',
  recalled: 'Recalled to draft',
  signed: 'Signed by client',
  countersigned: 'Countersigned by agency',
  completed: 'Marked completed',
  declined: 'Declined by client',
  expired: 'Offer expired',
  cancelled: 'Cancelled',
};

// Whole rupees show no decimals (₹30,000); paise always show two digits (₹1,067.80)
export const formatINR = (n) => {
  const v = Math.round(Number(n || 0) * 100) / 100;
  const d = Number.isInteger(v) ? 0 : 2;
  return `₹${v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d })}`;
};

export const formatDate = (d, withTime = false) => {
  if (!d) return '—';
  const date = new Date(d);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' } : {}),
  });
};

export const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Mirrors the server calculation so the builder can show live totals.
export const computeTotals = ({ lineItems = [], discount = 0, taxRate = 0, paymentSchedule = [] }) => {
  const r2 = (n) => Math.round(n * 100) / 100;
  const subtotal = lineItems.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.rate) || 0), 0);
  const disc = Math.min(Number(discount) || 0, subtotal);
  const taxAmount = ((subtotal - disc) * (Number(taxRate) || 0)) / 100;
  const total = r2(subtotal - disc + taxAmount);
  const percentSum = paymentSchedule.reduce((s, m) => s + (Number(m.percent) || 0), 0);
  let allocated = 0;
  const schedule = paymentSchedule.map((m, i) => {
    let amount;
    if (i === paymentSchedule.length - 1 && percentSum === 100) amount = r2(total - allocated);
    else {
      amount = r2((total * (Number(m.percent) || 0)) / 100);
      allocated += amount;
    }
    return { ...m, amount };
  });
  return { subtotal: r2(subtotal), discount: r2(disc), taxAmount: r2(taxAmount), total, schedule, percentSum };
};

// Indian numbering system: 1,23,456 → "One Lakh Twenty Three Thousand Four Hundred Fifty Six"
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const twoDigits = (n) => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`);
const threeDigits = (n) => {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  return [h ? `${ONES[h]} Hundred` : '', rest ? twoDigits(rest) : ''].filter(Boolean).join(' ');
};
export const amountInWords = (amount) => {
  const rupees = Math.floor(Number(amount) || 0);
  const paise = Math.round(((Number(amount) || 0) - rupees) * 100);
  if (rupees === 0 && paise === 0) return 'Zero Rupees Only';
  const parts = [];
  let n = rupees;
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(`${threeDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (n) parts.push(threeDigits(n));
  let words = `${parts.join(' ')} Rupees`;
  if (paise) words += ` and ${twoDigits(paise)} Paise`;
  return `${words} Only`;
};

export const apiError = (err, fallback = 'Something went wrong') =>
  err?.response?.data?.message || err?.message || fallback;
