// Labels and colours for support tickets (shared by client and admin screens)
export const TICKET_STATUS = {
  open: { label: 'Open', client: 'Received', cls: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  in_progress: { label: 'In progress', client: 'In progress', cls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  waiting_on_client: { label: 'Waiting on client', client: 'Awaiting your reply', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  resolved: { label: 'Resolved', client: 'Resolved', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  closed: { label: 'Closed', client: 'Closed', cls: 'bg-white/5 text-gray-400 border-white/10' },
};

export const CATEGORY_LABELS = {
  bug: 'Something is broken',
  change_request: 'Change request',
  content_update: 'Content update',
  billing: 'Billing',
  hosting_domain: 'Hosting / domain / email',
  general: 'General question',
};

export const PRIORITY = {
  low: { label: 'Low', cls: 'text-gray-400' },
  normal: { label: 'Normal', cls: 'text-gray-300' },
  high: { label: 'High', cls: 'text-amber-300' },
  urgent: { label: 'Urgent', cls: 'text-red-300' },
};

export const ACTIVE = ['open', 'in_progress', 'waiting_on_client'];

export const timeAgo = (d) => {
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} d ago`;
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
