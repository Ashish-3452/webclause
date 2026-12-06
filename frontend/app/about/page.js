import Link from 'next/link';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { agency } from '../../components/legal/LegalPage';

export const metadata = {
  title: 'About Us',
  description: `${agency.name} is a web design and development agency from ${agency.address}, building fast, modern websites, online stores and web apps for businesses.`,
  alternates: { canonical: '/about' },
};

const SERVICES = [
  ['Website design & development', 'Fast, mobile-first business websites that turn visitors into enquiries.'],
  ['E-commerce stores', 'Online stores with payments, orders and inventory you can manage yourself.'],
  ['Custom web applications', 'Portals, dashboards and booking systems built around how you work.'],
  ['SEO', 'Technical and on-page SEO so customers find you on Google.'],
  ['Maintenance & support', 'Updates, backups, security and fixes, so your site stays healthy.'],
];

const PROCESS = [
  ['Discuss', 'A free consultation to understand your business, goals and budget.'],
  ['Agree', 'A clear written agreement with scope, timeline and payment milestones, signed online.'],
  ['Build', 'You follow progress in your Client Portal and review previews at each stage.'],
  ['Launch', 'We go live on your domain, hand over access, and train you to manage it.'],
  ['Support', 'Free support after launch, with maintenance plans available after that.'],
];

const PROMISES = [
  ['Transparent pricing', 'A fixed quote in writing before any work starts. No hidden charges.'],
  ['Pay in milestones', 'Pay step by step as work progresses, online or by bank transfer.'],
  ['You own your website', 'Full ownership of your custom design and code once it is paid for.'],
  ['One portal for everything', 'Agreements, invoices, payments and project updates in one place.'],
];

const card = 'rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]';

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="relative min-h-screen bg-gray-50 dark:bg-[#0B0C10] text-gray-700 dark:text-gray-300 pt-28 sm:pt-32 pb-20 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-blue-500/10 dark:from-cyan-500/10 to-transparent" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Intro */}
          <section className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-cyan-400">About {agency.name}</p>
            <h1 className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-gray-900 dark:text-white">
              We build websites that work as hard as you do.
            </h1>
            <p className="mt-6 text-base sm:text-lg leading-relaxed text-gray-600 dark:text-gray-400">
              {agency.name} is a web design and development agency based in {agency.address}. We help small businesses, startups and professionals across India get online with fast, modern websites, online stores and web applications, and we stay with them after launch.
            </p>
          </section>

          {/* Services */}
          <section className="mt-20">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">What we do</h2>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SERVICES.map(([t, d]) => (
                <div key={t} className={`${card} p-6`}>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{d}</p>
                </div>
              ))}
              <Link href="/services" className={`${card} p-6 flex items-center justify-center text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:border-blue-400 dark:hover:border-cyan-400/50 transition-colors`}>
                Explore all services →
              </Link>
            </div>
          </section>

          {/* Process */}
          <section className="mt-20">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">How we work</h2>
            <ol className="mt-8 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {PROCESS.map(([t, d], i) => (
                <li key={t} className={`${card} p-6`}>
                  <span className="inline-flex w-8 h-8 items-center justify-center rounded-full text-sm font-bold text-white dark:text-black bg-gradient-to-br from-blue-500 to-purple-500 dark:from-cyan-400 dark:to-blue-500">{i + 1}</span>
                  <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{d}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Promises */}
          <section className="mt-20">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Our promise to you</h2>
            <div className="mt-8 grid sm:grid-cols-2 gap-4">
              {PROMISES.map(([t, d]) => (
                <div key={t} className={`${card} p-6 flex gap-4`}>
                  <span className="mt-0.5 text-blue-600 dark:text-cyan-400" aria-hidden>✓</span>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Business details + CTA */}
          <section className="mt-20 grid lg:grid-cols-[1fr_1.2fr] gap-6 items-stretch">
            <div className={`${card} p-6 sm:p-8`}>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Business details</h2>
              <dl className="mt-5 space-y-4 text-sm">
                <div><dt className="text-gray-500">Business name</dt><dd className="mt-0.5 text-gray-900 dark:text-white">{agency.legalName}</dd></div>
                {agency.signatory && <div><dt className="text-gray-500">{agency.signatoryDesignation}</dt><dd className="mt-0.5 text-gray-900 dark:text-white">{agency.signatory}</dd></div>}
                <div><dt className="text-gray-500">Address</dt><dd className="mt-0.5 text-gray-900 dark:text-white">{agency.address}</dd></div>
                <div><dt className="text-gray-500">Email</dt><dd className="mt-0.5"><a className="text-blue-600 dark:text-cyan-400 hover:underline" href={`mailto:${agency.email}`}>{agency.email}</a></dd></div>
                <div><dt className="text-gray-500">Phone / WhatsApp</dt><dd className="mt-0.5"><a className="text-blue-600 dark:text-cyan-400 hover:underline" href={`tel:${agency.phone.replace(/\s/g, '')}`}>{agency.phone}</a></dd></div>
                {agency.gstin && <div><dt className="text-gray-500">GSTIN</dt><dd className="mt-0.5 font-mono text-gray-900 dark:text-white">{agency.gstin}</dd></div>}
              </dl>
            </div>
            <div className="rounded-2xl p-8 sm:p-10 flex flex-col justify-center bg-gradient-to-br from-blue-600 to-purple-600 dark:from-cyan-500/20 dark:to-blue-600/20 dark:border dark:border-cyan-400/30 text-white">
              <h2 className="text-2xl sm:text-3xl font-bold">Let&rsquo;s build something great together.</h2>
              <p className="mt-3 text-white/80">Tell us about your project. The first consultation is free, and you get a written quote with no obligation.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/contact" className="px-5 py-3 rounded-xl font-semibold bg-white text-gray-900 hover:bg-gray-100 transition-colors">Get a free quote</Link>
                <Link href="/pricing" className="px-5 py-3 rounded-xl font-semibold border border-white/40 hover:bg-white/10 transition-colors">See pricing</Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
