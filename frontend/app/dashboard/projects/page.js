'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../utils/api';
import { Spinner } from '../../../components/agreements/ui';
import { PortalHeading, EmptyState } from '../../../components/portal/PortalShell';
import { ProjectCard, fetchList } from '../../../components/portal/Rows';

export default function ClientProjects() {
  const [projects, setProjects] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchList(api, '/client/projects').then((list) => alive && setProjects(list));
    return () => {
      alive = false;
    };
  }, []);

  if (!projects) return <div className="flex min-h-[50vh] items-center justify-center"><Spinner /></div>;

  const active = projects.filter((p) => p.status !== 'completed');
  const done = projects.filter((p) => p.status === 'completed');

  return (
    <>
      <PortalHeading title="Projects" text="Follow every stage of your website, from planning to launch." />
      {projects.length === 0 ? (
        <EmptyState title="No project yet" text="Your project appears here as soon as work is scheduled. We will email you when it starts.">
          <Link href="/dashboard/support?new=1" className="text-sm font-semibold text-indigo-300 hover:text-white">Have a question? Message us →</Link>
        </EmptyState>
      ) : (
        <div className="space-y-10">
          {active.length > 0 && (
            <section>
              {done.length > 0 && <h2 className="mb-4 text-lg font-semibold text-white">In progress</h2>}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {active.map((p) => <ProjectCard key={p._id} project={p} />)}
              </div>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <h2 className="mb-4 text-lg font-semibold text-white">Completed</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {done.map((p) => <ProjectCard key={p._id} project={p} />)}
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
