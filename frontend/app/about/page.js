import Link from 'next/link';
import Icon from '../../components/home/Icon';
import { Reveal, Stagger, StaggerItem } from '../../components/home/Motion';
import { SiteShell, PageHero, CtaBanner } from '../../components/site/Blocks';
import { LogoMark } from '../../components/brand/Logo';
import { SERVICES, PHONE_LINK, sectionTitle, eyebrow, gradText, card, altSection, container, linkArrow } from '../../components/site/ui';
import agency from '../../backend/config/agency';

export const metadata = {
  title: 'About Us',
  description: `${agency.name} is a web design and development studio from ${agency.address}, building fast, modern websites, online stores and web apps for businesses across India.`,
  alternates: { canonical: '/about' },
};

const PROCESS = [
  ['Discuss', 'A free consultation to understand your business, goals and budget.'],
  ['Agree', 'A clear written agreement with scope, timeline and payment milestones, signed online.'],
  ['Build', 'You follow progress in your client portal and review previews at each stage.'],
  ['Launch', 'We go live on your domain, hand over access and show you how to manage it.'],
  ['Support', 'Free support after launch, with maintenance plans available after that.'],
];

const VALUES = [
  ['doc', 'Clarity over promises', 'Everything we agree is written down: scope, price, timeline and what is not included.'],
  ['card', 'Fair, step-by-step payments', 'You pay in milestones as work is delivered, with a proper invoice every time.'],
  ['key', 'Your website is yours', 'Full ownership of your custom design, code, domain and hosting once it is paid for.'],
  ['support', 'Direct, honest communication', 'You talk to the people building your website, not a call centre.'],
];

export default function AboutPage() {
  const initials = agency.signatory.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <SiteShell>
      <PageHero
        label={`About ${agency.name}`}
        title="We build websites that"
        highlight="work as hard as you do"
        text={`${agency.name} is a web design and development studio based in ${agency.address}. We help small businesses, startups and professionals across India get online with fast, modern websites, online stores and web apps, and we stay with them after launch.`}
      />

      <section className="pb-20 sm:pb-28">
        <div className={`${container} grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center`}>
          <Reveal>
            <p className={eyebrow}>Why we started</p>
            <h2 className={`mt-3 ${sectionTitle}`}>A website project should feel <span className={gradText}>simple and safe</span></h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed">
              <p>Too many business owners have paid for a website and then waited months, with no updates, unclear costs and no access to their own site.</p>
              <p>We built {agency.name} to fix that. Every project starts with a written agreement, payments happen in milestones, and every client gets a private portal to see progress, invoices and documents at any time.</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="relative overflow-hidden rounded-3xl bg-[#0b0c14] p-8 sm:p-10 text-gray-300">
              <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4b4ff0]/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#1d7bff]/25 blur-3xl" />
              <div className="relative">
                <LogoMark className="w-14 h-14" />
                <p className="mt-6 text-xl sm:text-2xl font-semibold leading-snug text-white">&ldquo;We treat every client&rsquo;s website like our own business depends on it, because theirs does.&rdquo;</p>
                {agency.signatory ? (
                  <div className="mt-8 flex items-center gap-3">
                    <span className="flex w-11 h-11 items-center justify-center rounded-full bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-sm font-bold text-white">{initials}</span>
                    <div>
                      <p className="font-semibold text-white">{agency.signatory}</p>
                      <p className="text-sm text-gray-400">{agency.signatoryDesignation}, {agency.name}</p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-8 text-sm text-gray-400">The {agency.name} team</p>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`py-20 sm:py-28 ${altSection}`}>
        <div className={container}>
          <Reveal className="max-w-2xl">
            <p className={eyebrow}>What we believe</p>
            <h2 className={`mt-3 ${sectionTitle}`}>How we treat every client</h2>
          </Reveal>
          <Stagger className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(([icon, t, d]) => (
              <StaggerItem key={t} className="h-full">
                <div className={`${card} h-full p-6`}>
                  <span className="flex w-10 h-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]"><Icon name={icon} className="w-5 h-5" /></span>
                  <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{t}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{d}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className={container}>
          <Reveal className="max-w-2xl mx-auto text-center">
            <p className={eyebrow}>How we work</p>
            <h2 className={`mt-3 ${sectionTitle}`}>Five clear steps, start to finish</h2>
          </Reveal>
          <Stagger className="relative mt-14 grid grid-cols-1 gap-8 md:grid-cols-5 md:gap-5">
            <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-indigo-300 dark:via-indigo-400/40 to-transparent" />
            {PROCESS.map(([t, d], i) => (
              <StaggerItem key={t} className="relative flex md:flex-col md:text-center gap-5 md:gap-0">
                <span className="relative z-10 flex w-12 h-12 shrink-0 md:mx-auto items-center justify-center rounded-full bg-white dark:bg-[#0f111a] border-2 border-indigo-200 dark:border-indigo-400/30 text-sm font-bold text-[#4b4ff0] dark:text-[#a5a6ff]">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="md:mt-5 font-semibold text-gray-900 dark:text-white">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed">{d}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className={`py-20 sm:py-28 ${altSection}`}>
        <div className={`${container} grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-8 items-start`}>
          <Reveal>
            <p className={eyebrow}>What we do</p>
            <h2 className={`mt-3 ${sectionTitle}`}>Services</h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link href={`/services#${s.id}`} className={`${card} group flex items-center gap-3 p-4 transition-colors hover:border-indigo-300 dark:hover:border-indigo-400/40`}>
                    <span className="flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-white"><Icon name={s.icon} className="w-4.5 h-4.5" /></span>
                    <span className="flex-1 font-medium text-gray-900 dark:text-white">{s.title}</span>
                    <Icon name="arrow" className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" strokeWidth={2} />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/portfolio" className={`mt-8 ${linkArrow}`}>See our work <Icon name="arrow" className="w-4 h-4" strokeWidth={2} /></Link>
          </Reveal>

          <Reveal delay={0.08} className={`${card} p-6 sm:p-8`}>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Business details</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="text-gray-500">Business name</dt><dd className="mt-0.5 font-medium text-gray-900 dark:text-white">{agency.legalName}</dd></div>
              {agency.signatory && <div><dt className="text-gray-500">{agency.signatoryDesignation}</dt><dd className="mt-0.5 font-medium text-gray-900 dark:text-white">{agency.signatory}</dd></div>}
              <div><dt className="text-gray-500">Address</dt><dd className="mt-0.5 font-medium text-gray-900 dark:text-white">{agency.address}</dd></div>
              <div><dt className="text-gray-500">Email</dt><dd className="mt-0.5"><a className="font-medium text-[#4b4ff0] dark:text-[#a5a6ff] hover:underline" href={`mailto:${agency.email}`}>{agency.email}</a></dd></div>
              <div><dt className="text-gray-500">Phone / WhatsApp</dt><dd className="mt-0.5"><a className="font-medium text-[#4b4ff0] dark:text-[#a5a6ff] hover:underline" href={PHONE_LINK}>{agency.phone}</a></dd></div>
              {agency.gstin && <div><dt className="text-gray-500">GSTIN</dt><dd className="mt-0.5 font-mono text-gray-900 dark:text-white">{agency.gstin}</dd></div>}
            </dl>
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-white/10 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              <Link href="/terms-and-conditions" className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-white">Terms</Link>
              <Link href="/privacy-policy" className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-white">Privacy</Link>
              <Link href="/refund-policy" className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-white">Refunds</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="pt-20 sm:pt-28">
        <CtaBanner title="Let's build something great together" />
      </div>
    </SiteShell>
  );
}
