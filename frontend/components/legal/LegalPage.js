import Link from 'next/link';
import Header from '../Header';
import Footer from '../Footer';
import agency from '../../backend/config/agency';

export { agency };

// Single source of truth for the date shown on every policy page.
// Update it whenever any policy text changes.
export const POLICY_UPDATED = '6 December 2026';

export const LEGAL_LINKS = [
  { href: '/about', label: 'About Us' },
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/refund-policy', label: 'Cancellation & Refund' },
  { href: '/shipping-policy', label: 'Service Delivery' },
  { href: '/contact', label: 'Contact Us' },
];

export const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/**
 * Layout for policy pages.
 * sections: [{ heading, content }] where content is JSX.
 */
export default function LegalPage({ eyebrow = 'Legal', title, intro, sections, current }) {
  return (
    <>
      <Header />
      <main className="relative min-h-screen bg-gray-50 dark:bg-[#0B0C10] text-gray-800 dark:text-gray-300 pt-28 sm:pt-32 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-blue-500/10 dark:from-cyan-500/10 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-cyan-400">{eyebrow}</p>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white">{title}</h1>
            <p className="mt-4 text-sm text-gray-500">Last updated: {POLICY_UPDATED}</p>
            {intro && <div className="mt-6 text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-400">{intro}</div>}
          </header>

          <div className="mt-12 grid lg:grid-cols-[220px_1fr] gap-10 items-start">
            <nav aria-label="On this page" className="hidden lg:block sticky top-28">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">On this page</p>
              <ol className="space-y-2 text-sm border-l border-gray-200 dark:border-white/10">
                {sections.map((s, i) => (
                  <li key={s.heading}>
                    <a href={`#${slug(s.heading)}`} className="block -ml-px pl-4 border-l border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white hover:border-blue-500 dark:hover:border-cyan-400 transition-colors">
                      {i + 1}. {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <article className="min-w-0 max-w-3xl space-y-10">
              {sections.map((s, i) => (
                <section key={s.heading} id={slug(s.heading)} className="scroll-mt-28">
                  <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white">
                    <span className="text-blue-600 dark:text-cyan-400 mr-2 tabular-nums">{i + 1}.</span>
                    {s.heading}
                  </h2>
                  <div className="legal-prose mt-4">{s.content}</div>
                </section>
              ))}

              <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6">
                <p className="font-semibold text-gray-900 dark:text-white">Questions about this policy?</p>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Email <a className="text-blue-600 dark:text-cyan-400 hover:underline" href={`mailto:${agency.email}`}>{agency.email}</a> or call{' '}
                  <a className="text-blue-600 dark:text-cyan-400 hover:underline" href={`tel:${agency.phone.replace(/\s/g, '')}`}>{agency.phone}</a>. We reply within 1 working day.
                </p>
              </div>

              <nav aria-label="Policies" className="flex flex-wrap gap-2 pt-2">
                {LEGAL_LINKS.filter((l) => l.href !== current).map((l) => (
                  <Link key={l.href} href={l.href} className="px-3 py-1.5 rounded-full text-xs border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:border-gray-400 dark:hover:border-white/30 transition-colors">
                    {l.label}
                  </Link>
                ))}
              </nav>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

/** Small "key facts" box shown at the top of a policy. */
export function Summary({ items }) {
  return (
    <div className="not-prose grid sm:grid-cols-2 gap-3 mt-8">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 py-3">
          <p className="text-[11px] uppercase tracking-wider text-gray-500">{k}</p>
          <p className="mt-0.5 text-sm font-medium text-gray-900 dark:text-white">{v}</p>
        </div>
      ))}
    </div>
  );
}
