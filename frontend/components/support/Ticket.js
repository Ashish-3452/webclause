'use client';

import { TICKET_STATUS, timeAgo } from '../../lib/tickets';
import { MessageFiles } from './Attachments';

export function TicketStatusBadge({ status, audience = 'admin' }) {
  const s = TICKET_STATUS[status] || TICKET_STATUS.open;
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>{audience === 'client' ? s.client : s.label}</span>;
}

// Chat-style thread. `me` is whose messages sit on the right ('client' or 'admin').
export function Conversation({ messages = [], me }) {
  return (
    <ol className="space-y-4">
      {messages.map((m) => {
        if (m.author === 'system') {
          return (
            <li key={m._id} className="flex items-center gap-3 text-xs text-gray-500">
              <span className="h-px flex-1 bg-white/10" />
              <span>{m.body} · {timeAgo(m.at)}</span>
              <span className="h-px flex-1 bg-white/10" />
            </li>
          );
        }
        const mine = m.author === me;
        return (
          <li key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 ${m.internal ? 'border border-dashed border-amber-400/40 bg-amber-500/10' : mine ? 'bg-gradient-to-br from-[#2563eb]/30 to-[#7c3aed]/30 border border-indigo-400/20' : 'bg-white/[0.05] border border-white/10'}`}>
              <p className="flex flex-wrap items-center gap-x-2 text-xs text-gray-400">
                <span className="font-semibold text-gray-200">{m.authorName || (m.author === 'admin' ? 'WebClause Support' : 'Client')}</span>
                {m.internal && <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-200">Internal note</span>}
                <time dateTime={m.at} title={new Date(m.at).toLocaleString('en-IN')}>{timeAgo(m.at)}</time>
              </p>
              {m.body && <p className="mt-1.5 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-gray-100">{m.body}</p>}
              <MessageFiles files={m.attachments} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
