'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Icon from '../home/Icon';
import { Stagger, StaggerItem } from '../home/Motion';

const safeUrl = (u) => (typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : '');

// The whole screenshot is shown at its own shape (never cropped); a branded placeholder when there is no image
function Cover({ project }) {
  const [broken, setBroken] = useState(false);
  const src = safeUrl(project.image);
  const badge = project.category && (
    <span className="absolute top-3 left-3 rounded-full bg-white/90 dark:bg-black/60 backdrop-blur px-3 py-1 text-[11px] font-medium text-gray-800 dark:text-gray-200">{project.category}</span>
  );
  if (!src || broken) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)] bg-[size:32px_32px]" />
          <span className="relative px-6 text-center text-xl font-bold text-white">{project.title}</span>
        </div>
        {badge}
      </div>
    );
  }
  return (
    <div className="relative overflow-hidden border-b border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-white/5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={project.title} loading="lazy" onError={() => setBroken(true)} className="block w-full h-auto transition-transform duration-700 group-hover:scale-[1.03]" />
      {badge}
    </div>
  );
}

// Projects managed by the admin in CMS → Portfolio. `exclude` hides projects already featured on the page.
export default function ProjectGrid({ exclude = [] }) {
  const [projects, setProjects] = useState(null);
  const [active, setActive] = useState('All');

  useEffect(() => {
    fetch('/api/cms/portfolio')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
      .then((d) => {
        const list = (d?.data?.projects || []).filter((p) => p?.title && !exclude.some((x) => String(p.link || '').includes(x)));
        setProjects(list);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (projects === null) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => <div key={i} className="h-80 rounded-2xl bg-gray-100 dark:bg-white/[0.04] animate-pulse" />)}
      </div>
    );
  }

  const categories = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  const shown = active === 'All' ? projects : projects.filter((p) => p.category === active);

  return (
    <>
      {categories.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === c ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900' : 'border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-white/25'}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      <Stagger key={active} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shown.map((p) => {
          const link = safeUrl(p.link);
          const Wrapper = link ? 'a' : 'div';
          return (
            <StaggerItem key={p.title} className="h-full">
              <Wrapper
                {...(link ? { href: link, target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 hover:border-indigo-300 dark:hover:border-indigo-400/40"
              >
                <Cover project={p} />
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{p.title}</h3>
                  {p.description && <p className="mt-2 flex-1 text-[15px] leading-relaxed line-clamp-3">{p.description}</p>}
                  {link && (
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
                      View project <Icon name="external" className="w-4 h-4" strokeWidth={2} />
                    </span>
                  )}
                </div>
              </Wrapper>
            </StaggerItem>
          );
        })}

        <StaggerItem className={shown.length ? 'h-full' : 'md:col-span-2 lg:col-span-3'}>
          <Link href="/contact" className="group flex h-full min-h-[220px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-white/10 p-8 text-center transition-colors hover:border-indigo-300 dark:hover:border-indigo-400/40">
            <span className="flex w-12 h-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff] transition-transform group-hover:scale-110">
              <Icon name="arrow" className="w-5 h-5" strokeWidth={2} />
            </span>
            <p className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">{shown.length ? 'Your project could be next' : 'More case studies are on the way'}</p>
            <p className="mt-1 text-[15px]">{shown.length ? 'Tell us what you want to build.' : 'Want to see work similar to your idea? Ask us and we will share relevant examples on a call.'}</p>
          </Link>
        </StaggerItem>
      </Stagger>
    </>
  );
}
