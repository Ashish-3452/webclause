import Link from 'next/link';
import Icon from '../../components/home/Icon';
import { Reveal, Stagger, StaggerItem } from '../../components/home/Motion';
import { SiteShell, PageHero, CtaBanner } from '../../components/site/Blocks';
import { SERVICES, sectionTitle, eyebrow, primaryBtn, secondaryBtn, card, altSection, container } from '../../components/site/ui';

export const metadata = {
  title: 'Services: Website Design, Development, E-Commerce & SEO',
  description: 'Website design, website development, e-commerce stores, custom web apps, SEO and maintenance for growing businesses in India. Fixed quotes and milestone payments.',
  alternates: { canonical: '/services' },
};

const INCLUDED = [
  ['doc', 'Written agreement', 'Scope, price, timeline and milestones agreed and e-signed before work starts.'],
  ['chart', 'Client portal', 'Follow progress, sign agreements, view invoices and pay online in one place.'],
  ['bolt', 'Fast & mobile-first', 'Every site is built to load quickly and look great on phones.'],
  ['key', 'Full ownership', 'Domain, hosting and code are handed over to you once the project is paid.'],
];

export default function ServicesPage() {
  return (
    <SiteShell>
      <PageHero
        label="Services"
        title="Everything you need to"
        highlight="grow online"
        text="One team for design, development, launch and support. Pick a single service or let us handle your complete online presence."
      >
        <nav aria-label="Services" className="mt-9 flex flex-wrap justify-center gap-2">
          {SERVICES.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="rounded-full border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.03] px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-indigo-300 dark:hover:border-indigo-400/40 hover:text-[#4b4ff0] dark:hover:text-white transition-colors">
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className={`py-16 sm:py-24 ${altSection}`}>
        <div className={`${container} space-y-6`}>
          {SERVICES.map((s, i) => (
            <Reveal key={s.id}>
              <article id={s.id} className={`${card} scroll-mt-28 grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-8 lg:gap-14 p-7 sm:p-10`}>
                <div>
                  <div className="flex items-center gap-4">
                    <span className="flex w-12 h-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-white shadow-lg shadow-indigo-500/25">
                      <Icon name={s.icon} className="w-6 h-6" />
                    </span>
                    <span className="text-sm font-semibold text-gray-400">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h2 className="mt-6 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{s.title}</h2>
                  <p className="mt-4 text-[15px] sm:text-base leading-relaxed">{s.long}</p>
                  <p className="mt-5 text-sm"><span className="font-semibold text-gray-900 dark:text-white">Ideal for: </span>{s.fit}</p>
                </div>
                <div className="flex flex-col justify-between gap-8">
                  <ul className="grid grid-cols-1 gap-3">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-start gap-3 rounded-xl bg-gray-50 dark:bg-white/[0.03] border border-gray-100 dark:border-white/5 px-4 py-3.5 text-[15px] text-gray-700 dark:text-gray-300">
                        <span className="mt-0.5 flex w-5 h-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          <Icon name="check" className="w-3 h-3" strokeWidth={3} />
                        </span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link href={`/contact?service=${encodeURIComponent(s.title)}`} className={primaryBtn}>
                      Discuss your project <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
                    </Link>
                    <Link href="/pricing" className={secondaryBtn}>See pricing</Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className={container}>
          <Reveal className="max-w-2xl mx-auto text-center">
            <p className={eyebrow}>Included with every project</p>
            <h2 className={`mt-3 ${sectionTitle}`}>No matter which service you choose</h2>
          </Reveal>
          <Stagger className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {INCLUDED.map(([icon, title, text]) => (
              <StaggerItem key={title} className="h-full">
                <div className={`${card} h-full p-6`}>
                  <span className="flex w-10 h-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]">
                    <Icon name={icon} className="w-5 h-5" />
                  </span>
                  <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <CtaBanner title="Not sure which service you need?" text="Tell us about your business and goals. We will suggest the right solution and send a written quote, free." />
    </SiteShell>
  );
}
