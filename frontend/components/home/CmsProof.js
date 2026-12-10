'use client';

import { useEffect, useState } from 'react';
import { Reveal, Stagger, StaggerItem } from './Motion';

// Stats and testimonials are managed by the admin in CMS. Sections stay hidden until there is content.
export default function CmsProof() {
  const [stats, setStats] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  useEffect(() => {
    const get = (s) => fetch(`/api/cms/${s}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    Promise.all([get('stats'), get('testimonials')]).then(([st, te]) => {
      setStats((st?.data?.stats || []).filter((x) => x?.value && x?.label).slice(0, 4));
      setTestimonials((te?.data?.testimonials || []).filter((t) => t?.quote && t?.author).slice(0, 3));
    });
  }, []);

  if (!stats.length && !testimonials.length) return null;

  return (
    <section className="relative py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {stats.length > 0 && (
          <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-3xl border border-gray-200 dark:border-white/10 bg-gray-200 dark:bg-white/10">
            {stats.map((s) => (
              <StaggerItem key={s.label} className="bg-white dark:bg-[#0c0e15] px-6 py-8 text-center">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-[#1d7bff] to-[#7b2ff7]">{s.value}</p>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{s.label}</p>
              </StaggerItem>
            ))}
          </Stagger>
        )}

        {testimonials.length > 0 && (
          <div className={stats.length ? 'mt-20' : ''}>
            <Reveal className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#4b4ff0] dark:text-[#8b8cff]">Client stories</p>
              <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">What our clients say</h2>
            </Reveal>
            <Stagger className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((t) => (
                <StaggerItem key={t.author} className="h-full">
                  <figure className="h-full flex flex-col rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-7">
                    <div className="flex gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <svg key={i} className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.18 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12L2.98 8.72c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z" /></svg>
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">&ldquo;{t.quote}&rdquo;</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <span className="flex w-10 h-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-sm font-bold text-white">
                        {t.author.trim().charAt(0).toUpperCase()}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-gray-900 dark:text-white">{t.author}</span>
                        {t.company && <span className="block text-xs text-gray-500">{t.company}</span>}
                      </span>
                    </figcaption>
                  </figure>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        )}
      </div>
    </section>
  );
}
