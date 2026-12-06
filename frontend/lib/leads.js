// Shared helpers for the Leads CRM (mirror backend/models/Lead.js)

export const LEAD_STATUS = {
  new: { label: 'New', dot: 'bg-sky-400', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  contacted: { label: 'Contacted', dot: 'bg-amber-400', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  qualified: { label: 'Qualified', dot: 'bg-violet-400', cls: 'bg-violet-500/15 text-violet-300 border-violet-500/30' },
  proposal: { label: 'Proposal sent', dot: 'bg-cyan-400', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
  won: { label: 'Won', dot: 'bg-emerald-400', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  lost: { label: 'Lost', dot: 'bg-red-400', cls: 'bg-red-500/15 text-red-300 border-red-500/30' },
};
export const LEAD_STATUSES = Object.keys(LEAD_STATUS);
export const OPEN_LEAD_STATUSES = ['new', 'contacted', 'qualified', 'proposal'];
const LEGACY = { converted: 'won', closed: 'lost' };
export const stageOf = (lead) => LEGACY[lead?.status] || lead?.status || 'new';

export const SOURCE_LABELS = {
  'contact-form': 'Contact form',
  'exit-popup': 'Exit popup',
  pricing: 'Pricing page',
  whatsapp: 'WhatsApp',
  phone: 'Phone call',
  instagram: 'Instagram',
  facebook: 'Facebook',
  google: 'Google',
  referral: 'Referral',
  direct: 'Direct',
  'blog-cta': 'Blog',
  manual: 'Manual',
  other: 'Other',
};

export const ACTIVITY_META = {
  note: { icon: '📝', label: 'Note' },
  call: { icon: '📞', label: 'Call' },
  whatsapp: { icon: '💬', label: 'WhatsApp' },
  email: { icon: '✉️', label: 'Email' },
  meeting: { icon: '🤝', label: 'Meeting' },
  status: { icon: '➜', label: 'Status' },
  system: { icon: '•', label: 'System' },
};

export const LOST_REASONS = ['Budget too low', 'Chose another agency', 'No response', 'Not ready yet', 'Just exploring', 'Not a fit'];

/** Indian mobile → wa.me number (adds 91 for 10-digit numbers) */
export const waNumber = (phone = '') => {
  const d = String(phone).replace(/\D/g, '');
  if (d.length === 10) return `91${d}`;
  if (d.length === 11 && d.startsWith('0')) return `91${d.slice(1)}`;
  return d;
};
export const waLink = (phone, text = '') => `https://wa.me/${waNumber(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** "Overdue 3d" / "Today" / "Tomorrow" / "in 5d" */
export const followUpLabel = (date, now = new Date()) => {
  if (!date) return null;
  const days = Math.round((startOfDay(new Date(date)) - startOfDay(now)) / 86400000);
  if (days < 0) return { text: `Overdue ${-days}d`, tone: 'text-red-400' };
  if (days === 0) return { text: 'Today', tone: 'text-amber-300' };
  if (days === 1) return { text: 'Tomorrow', tone: 'text-gray-300' };
  return { text: `in ${days}d`, tone: 'text-gray-400' };
};

export const isFollowUpDue = (lead, now = new Date()) =>
  OPEN_LEAD_STATUSES.includes(stageOf(lead)) && lead.followUpAt && new Date(lead.followUpAt) <= now;

/** "5m ago", "3h ago", "2d ago" */
export const timeAgo = (date, now = Date.now()) => {
  const s = Math.max(0, Math.floor((now - new Date(date).getTime()) / 1000));
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** yyyy-mm-dd for N days from today (local time) */
export const daysFromNow = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
