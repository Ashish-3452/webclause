'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../../components/agreements/ui';
import { PortalHeading, EmptyState } from '../../components/portal/PortalShell';
import { ProjectCard, InvoiceRow, AgreementRow, fetchList } from '../../components/portal/Rows';
import { formatINR, AWAITING_CLIENT } from '../../lib/agreements';
import { OPEN_STATUSES, amountDue, isOverdue } from '../../lib/invoices';

const OPEN_TICKETS = ['open', 'in_progress', 'waiting_on_client'];

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

function SectionHead({ title, href, count }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {href && count > 0 && (
        <Link href={href} className="text-sm font-medium text-indigo-300 hover:text-white">
          View all{count > 3 ? ` (${count})` : ''} →
        </Link>
      )}
    </div>
  );
}

function Stat({ label, value, note, tone = '' }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
      <p className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${tone || 'text-white'}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
}

function ActionCard({ href, title, text, cta, tone }) {
  const tones = {
    brand: 'border-indigo-400/30 bg-indigo-500/[0.08] hover:border-indigo-400/60',
    danger: 'border-red-400/30 bg-red-500/[0.07] hover:border-red-400/60',
  };
  return (
    <Link href={href} className={`group flex items-center justify-between gap-4 rounded-2xl border p-4 sm:p-5 transition-all ${tones[tone] || tones.brand}`}>
      <div className="min-w-0">
        <p className="font-semibold text-white">{title}</p>
        <p className="mt-0.5 text-sm text-gray-400">{text}</p>
      </div>
      <span className="shrink-0 text-sm font-semibold text-white">{cta} →</span>
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchList(api, '/client/projects'),
      fetchList(api, '/client/agreements'),
      fetchList(api, '/client/invoices', (d) => d?.invoices),
      fetchList(api, '/tickets/mine', (d) => d?.tickets),
    ]).then(([projects, agreements, invoices, tickets]) => alive && setData({ projects, agreements, invoices, tickets }));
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

  const { projects, agreements, invoices, tickets } = data;
  const toSign = agreements.filter((a) => AWAITING_CLIENT.includes(a.status));
  const unpaid = invoices.filter((i) => OPEN_STATUSES.includes(i.status) && amountDue(i) > 0);
  const overdue = unpaid.filter(isOverdue);
  const totalDue = unpaid.reduce((s, i) => s + amountDue(i), 0);
  const totalPaid = invoices.reduce((s, i) => s + (i.amountPaid || 0), 0);
  const openTickets = tickets.filter((t) => OPEN_TICKETS.includes(t.status));
  const unread = tickets.filter((t) => t.unread);
  const activeProjects = projects.filter((p) => p.status !== 'completed');
  const firstName = (user?.name || '').split(' ')[0];
  const isNew = !projects.length && !agreements.length && !invoices.length;

  const actions = [];
  toSign.forEach((a) =>
    actions.push({ key: `a${a._id}`, href: `/dashboard/agreements/view?id=${a._id}`, title: `Please review and sign: ${a.title}`, text: a.total > 0 ? `${formatINR(a.total)} · work starts after you sign` : 'Work starts after you sign', cta: 'Review' })
  );
  unpaid.forEach((i) =>
    actions.push({
      key: `i${i._id}`,
      href: `/dashboard/invoices/view?id=${i._id}`,
      title: `${isOverdue(i) ? 'Overdue' : 'Payment due'}: ${formatINR(amountDue(i))}`,
      text: `${i.title || i.number}`,
      cta: 'Pay now',
      tone: isOverdue(i) ? 'danger' : 'brand',
    })
  );
  unread.forEach((t) =>
    actions.push({ key: `t${t._id}`, href: `/dashboard/support/view?id=${t._id}`, title: `New reply on your request`, text: `${t.number} · ${t.subject}`, cta: 'Read' })
  );

  return (
    <>
      <PortalHeading
        title={`${greeting()}${firstName ? `, ${firstName}` : ''}`}
        text={actions.length ? `You have ${actions.length} thing${actions.length > 1 ? 's' : ''} that need${actions.length > 1 ? '' : 's'} your attention.` : isNew ? 'Welcome to your Client Portal.' : 'Everything is up to date. Here is where your project stands.'}
      >
        <Link href="/dashboard/support?new=1" className="rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white hover:border-white/30 transition-colors">
          Ask for help
        </Link>
      </PortalHeading>

      {actions.length > 0 && (
        <section className="mb-10 space-y-3" aria-label="Needs your attention">
          {actions.slice(0, 5).map(({ key, ...a }) => (
            <ActionCard key={key} {...a} />
          ))}
        </section>
      )}

      {isNew ? (
        <EmptyState
          title="Your project will appear here"
          text="Once we agree the scope, your agreement, invoices and project progress all show up on this page. We will email you whenever something needs your attention."
        >
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/support?new=1" className="rounded-full px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]">
              Send us a message
            </Link>
            <Link href="/pricing" className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white hover:border-white/30">
              See plans
            </Link>
          </div>
        </EmptyState>
      ) : (
        <>
          <section className="mb-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Summary">
            <Stat label="Active projects" value={activeProjects.length} note={`${projects.length - activeProjects.length} completed`} />
            <Stat label="Amount due" value={formatINR(totalDue)} note={overdue.length ? `${overdue.length} overdue` : unpaid.length ? `${unpaid.length} invoice${unpaid.length > 1 ? 's' : ''}` : 'Nothing to pay'} tone={overdue.length ? 'text-red-300' : ''} />
            <Stat label="Paid so far" value={formatINR(totalPaid)} note={`${invoices.length} invoice${invoices.length === 1 ? '' : 's'}`} />
            <Stat label="Open requests" value={openTickets.length} note={unread.length ? `${unread.length} new repl${unread.length > 1 ? 'ies' : 'y'}` : 'Support'} />
          </section>

          <section className="mb-10">
            <SectionHead title="Projects" href="/dashboard/projects" count={projects.length} />
            {projects.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.slice(0, 3).map((p) => (
                  <ProjectCard key={p._id} project={p} />
                ))}
              </div>
            ) : (
              <EmptyState title="No project yet" text="Your project appears here as soon as work is scheduled." />
            )}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-8">
            <section>
              <SectionHead title="Invoices" href="/dashboard/invoices" count={invoices.length} />
              {invoices.length ? (
                <div className="space-y-3">
                  {invoices.slice(0, 3).map((i) => (
                    <InvoiceRow key={i._id} invoice={i} />
                  ))}
                </div>
              ) : (
                <EmptyState title="No invoices yet" />
              )}
            </section>
            <section>
              <SectionHead title="Agreements" href="/dashboard/agreements" count={agreements.length} />
              {agreements.length ? (
                <div className="space-y-3">
                  {agreements.slice(0, 3).map((a) => (
                    <AgreementRow key={a._id} agreement={a} />
                  ))}
                </div>
              ) : (
                <EmptyState title="No agreements yet" />
              )}
            </section>
          </div>
        </>
      )}

      <Link
        href="/dashboard/support"
        className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-gradient-to-r from-[#1d7bff]/10 via-[#4b4ff0]/10 to-[#7b2ff7]/10 p-5 sm:p-6 hover:border-white/20 transition-colors"
      >
        <div>
          <p className="font-semibold text-white">Need a change or found a problem on your website?</p>
          <p className="mt-1 text-sm text-gray-400">Raise a support request and follow every reply here. We usually respond within one working day.</p>
        </div>
        <span className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900">Get support</span>
      </Link>
    </>
  );
}
