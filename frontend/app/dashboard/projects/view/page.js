'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../../utils/api';
import { Spinner } from '../../../../components/agreements/ui';
import { PortalHeading } from '../../../../components/portal/PortalShell';
import { ProjectStatusBadge, ProgressBar, projectProgress, InvoiceRow, AgreementRow, fetchList } from '../../../../components/portal/Rows';
import { formatDate } from '../../../../lib/agreements';

function Fact({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
      <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
      <p className="mt-1.5 font-semibold text-white">{value}</p>
    </div>
  );
}

function ProjectContent() {
  const id = useSearchParams().get('id');
  const [state, setState] = useState({ loading: true, project: null, invoices: [], agreements: [] });

  useEffect(() => {
    if (!id) return undefined;
    let alive = true;
    Promise.all([
      api.get(`/client/projects/${id}`).then((r) => r.data).catch(() => null),
      fetchList(api, '/client/invoices', (d) => d?.invoices),
      fetchList(api, '/client/agreements'),
    ]).then(([project, invoices, agreements]) => {
      if (!alive) return;
      const mine = (x) => String(x.projectId?._id || x.projectId || '') === String(id);
      setState({ loading: false, project, invoices: invoices.filter(mine), agreements: agreements.filter(mine) });
    });
    return () => {
      alive = false;
    };
  }, [id]);

  const { loading, project, invoices, agreements } = state;
  if (id && loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (!project) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-white">
        <p className="text-xl">Project not found</p>
        <Link href="/dashboard/projects" className="text-sm text-indigo-300">← All projects</Link>
      </div>
    );
  }

  const { total, done, percent } = projectProgress(project);
  const milestones = project.milestones || [];
  const nextIndex = project.status === 'completed' ? -1 : milestones.findIndex((m) => !m.completed);

  return (
    <>
      <PortalHeading
        eyebrow={<Link href="/dashboard/projects" className="hover:text-white">← All projects</Link>}
        title={project.title}
        text={project.description || undefined}
      >
        <ProjectStatusBadge status={project.status} />
      </PortalHeading>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-7">
          <ProgressBar percent={percent} label={total ? `${done} of ${total} milestones done` : 'Overall progress'} />

          <h2 className="mt-8 mb-4 font-semibold text-white">Milestones</h2>
          {milestones.length ? (
            <ol className="relative">
              {milestones.map((m, i) => {
                const current = i === nextIndex;
                const last = i === milestones.length - 1;
                return (
                  <li key={m._id || i} className="relative flex gap-4 pb-6 last:pb-0">
                    {!last && <span className={`absolute left-[13px] top-8 bottom-1 w-0.5 rounded ${m.completed ? 'bg-[#4b4ff0]/60' : 'bg-white/10'}`} aria-hidden="true" />}
                    <span
                      className={`relative z-10 flex w-7 h-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        m.completed
                          ? 'bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-white'
                          : current
                            ? 'border-2 border-[#8b8cff] bg-[#07080d] text-[#a5a6ff]'
                            : 'border border-white/15 bg-[#07080d] text-gray-500'
                      }`}
                    >
                      {m.completed ? (
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.2} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </span>
                    <div className="pt-0.5">
                      <p className={m.completed ? 'text-gray-400' : current ? 'font-semibold text-white' : 'text-gray-300'}>{m.title}</p>
                      <p className="mt-0.5 text-xs text-gray-500">{m.completed ? 'Done' : current ? 'In progress now' : 'Coming up'}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="text-sm text-gray-400">We add milestones once planning is complete, so you can follow every stage here.</p>
          )}
        </section>

        <aside className="space-y-3">
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <Fact label="Start date" value={project.timeline?.start ? formatDate(project.timeline.start) : 'To be scheduled'} />
            <Fact label="Target date" value={project.timeline?.end ? formatDate(project.timeline.end) : 'To be scheduled'} />
          </div>
          <Link
            href="/dashboard/support?new=1"
            className="block rounded-2xl border border-white/10 bg-gradient-to-r from-[#1d7bff]/10 via-[#4b4ff0]/10 to-[#7b2ff7]/10 p-4 hover:border-white/20 transition-colors"
          >
            <p className="font-semibold text-white">Question about this project?</p>
            <p className="mt-0.5 text-sm text-gray-400">Send us a support request →</p>
          </Link>
        </aside>
      </div>

      {(agreements.length > 0 || invoices.length > 0) && (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {agreements.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Agreement</h2>
              <div className="space-y-3">
                {agreements.map((a) => (
                  <AgreementRow key={a._id} agreement={a} />
                ))}
              </div>
            </section>
          )}
          {invoices.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Invoices</h2>
              <div className="space-y-3">
                {invoices.map((i) => (
                  <InvoiceRow key={i._id} invoice={i} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}

export default function ProjectDetail() {
  return (
    <Suspense fallback={<div className="min-h-[50vh]" />}>
      <ProjectContent />
    </Suspense>
  );
}
