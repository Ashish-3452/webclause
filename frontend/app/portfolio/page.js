import Image from 'next/image';
import Icon from '../../components/home/Icon';
import { Reveal } from '../../components/home/Motion';
import { SiteShell, PageHero, CtaBanner } from '../../components/site/Blocks';
import ProjectGrid from '../../components/site/ProjectGrid';
import { secondaryBtn, eyebrow, sectionTitle, altSection, container } from '../../components/site/ui';

export const metadata = {
  title: 'Portfolio: Websites & Web Apps We Have Built',
  description: 'See websites, online stores and web applications designed and developed by WebClause, including the SwasthHub telemedicine platform.',
  alternates: { canonical: '/portfolio' },
};

const CASE = {
  url: 'https://swasthhub.vercel.app',
  tags: ['Web App', 'Healthcare', 'Booking'],
  challenge: 'Patients needed a simple way to find the right doctor, book a time and consult online, without phone calls or waiting rooms.',
  solution: 'We designed and built a telemedicine platform with doctor search by specialty or symptom, instant slot booking and secure video consultations.',
  features: ['Doctor search by specialty & symptom', 'One-click appointment booking', 'Secure online video consultations', 'Responsive design for phones'],
};

export default function PortfolioPage() {
  return (
    <SiteShell>
      <PageHero
        label="Our work"
        title="Products we have"
        highlight="designed & built"
        text="Real websites and applications, live and in use. Every project starts with a clear agreement and ends with a product our clients own."
      />

      <section className="pb-20 sm:pb-28">
        <div className={container}>
          <Reveal>
            <article className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-center rounded-3xl border border-gray-200 dark:border-white/10 bg-gradient-to-br from-gray-50 to-white dark:from-white/[0.04] dark:to-transparent p-5 sm:p-8 lg:p-10">
              <a href={CASE.url} target="_blank" rel="noopener noreferrer" className="group block rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 bg-white shadow-2xl shadow-indigo-500/10">
                <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-[#151823] border-b border-gray-200 dark:border-white/10">
                  <span className="w-2 h-2 rounded-full bg-red-400" />
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-[11px] text-gray-500">swasthhub.vercel.app</span>
                </div>
                <Image src="/portfolio/swasthhub.png" alt="SwasthHub telemedicine platform home page" width={1440} height={900} priority sizes="(min-width: 1024px) 700px, 100vw" className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]" />
              </a>
              <div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-gray-900 dark:bg-white px-3 py-1 text-xs font-semibold text-white dark:text-gray-900">Featured</span>
                  {CASE.tags.map((t) => <span key={t} className="rounded-full bg-indigo-50 dark:bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-200">{t}</span>)}
                </div>
                <h2 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">SwasthHub: telemedicine platform</h2>
                <dl className="mt-5 space-y-4 text-[15px] leading-relaxed">
                  <div><dt className="font-semibold text-gray-900 dark:text-white">The challenge</dt><dd className="mt-1">{CASE.challenge}</dd></div>
                  <div><dt className="font-semibold text-gray-900 dark:text-white">What we built</dt><dd className="mt-1">{CASE.solution}</dd></div>
                </dl>
                <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {CASE.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                      <Icon name="check" className="mt-0.5 w-4 h-4 shrink-0 text-[#4b4ff0] dark:text-[#8b8cff]" strokeWidth={2.4} /> {f}
                    </li>
                  ))}
                </ul>
                <a href={CASE.url} target="_blank" rel="noopener noreferrer" className={`${secondaryBtn} mt-8`}>
                  Visit live site <Icon name="external" className="w-4 h-4" strokeWidth={2} />
                </a>
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      <section className={`py-20 sm:py-28 ${altSection}`}>
        <div className={container}>
          <Reveal className="max-w-2xl mb-12">
            <p className={eyebrow}>More projects</p>
            <h2 className={`mt-3 ${sectionTitle}`}>Recent work</h2>
          </Reveal>
          <ProjectGrid exclude={['swasthhub']} />
        </div>
      </section>

      <CtaBanner title="Want results like these?" text="Tell us about your project. You get a free consultation and a written quote, with no obligation." />
    </SiteShell>
  );
}
