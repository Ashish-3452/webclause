import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script';
import Header from '../Header';
import Footer from '../Footer';
import Icon from './Icon';
import HeroVisual from './HeroVisual';
import CmsProof from './CmsProof';
import { MotionRoot, Reveal, Stagger, StaggerItem } from './Motion';
import { CtaBanner } from '../site/Blocks';
import { WHATSAPP, SERVICES, PLANS, sectionTitle, eyebrow, gradText, primaryBtn, secondaryBtn } from '../site/ui';

const STEPS = [
  { title: 'Free consultation', text: 'We understand your business, goals and budget on a call. No obligation.' },
  { title: 'Clear agreement', text: 'A fixed quote with scope, timeline and milestones that you review and e-sign online.' },
  { title: 'Design & build', text: 'You follow progress in your client portal and approve each stage on a live preview.' },
  { title: 'Launch', text: 'We go live on your domain, hand over every login and show you how to manage it.' },
  { title: 'Ongoing support', text: 'Free support after launch, with maintenance plans when you need them.' },
];

const DIFFERENCE = [
  { icon: 'doc', title: 'Everything in writing', text: 'A detailed agreement before work starts: scope, price, timeline and what is not included. No surprises.' },
  { icon: 'card', title: 'Pay in milestones', text: 'Pay step by step as work is delivered, online by UPI, card or net banking, with a GST invoice every time.' },
  { icon: 'chart', title: 'Your own client portal', text: 'Agreements, invoices, payments and project updates in one place, available 24×7.' },
  { icon: 'key', title: 'You own it, fully', text: 'Your domain, your hosting, your code. Everything is handed over to you once the project is paid.' },
  { icon: 'bolt', title: 'Built for speed', text: 'Modern technology that scores high on Google Core Web Vitals, so pages load fast on every phone.' },
  { icon: 'support', title: 'Real people, quick replies', text: 'Talk directly to the people building your website on WhatsApp or a call. We reply within one working day.' },
];

const TECH = ['Next.js', 'React', 'Node.js', 'MongoDB', 'Tailwind CSS', 'TypeScript', 'Razorpay', 'Vercel', 'AWS'];

const FAQS = [
  ['How long does it take to build a website?', 'A landing page takes about a week, a business website 2 to 3 weeks, and an online store about 5 weeks. Your exact timeline is written in your agreement before we start.'],
  ['How much does a website cost?', 'Most business websites cost between ₹8,000 and ₹25,000, depending on pages and features. You get a fixed written quote after a free consultation, with no hidden charges.'],
  ['How do payments work?', 'You pay in milestones, usually an advance to start and the balance before launch. You can pay online by UPI, card or net banking through Razorpay, or by bank transfer, and you get a proper invoice for every payment.'],
  ['Will I own my website?', 'Yes. Once the project is paid, the custom design and code are yours, along with your domain and hosting logins.'],
  ['Do you provide hosting, domain and maintenance?', 'Yes. We help you buy and set up your domain, hosting, SSL and business email, and offer maintenance plans for updates, backups and security after launch.'],
  ['Can you redesign my existing website?', 'Absolutely. We can modernise your current website while keeping your content and protecting your Google rankings.'],
];

export default function HomePage() {
  return (
    <MotionRoot>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-HW3V7DBMRQ" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-HW3V7DBMRQ');`}
      </Script>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1555747509325473');fbq('track','PageView');`}
      </Script>

      <Header />

      <main className="overflow-x-clip bg-white dark:bg-[#07080c] text-gray-600 dark:text-gray-400">
        {/* ================= HERO ================= */}
        <section className="relative pt-14 sm:pt-20 lg:pt-24 pb-20 sm:pb-28">
          {/* backdrop */}
          <div className="pointer-events-none absolute inset-0 -z-0">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.07)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
            <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-r from-[#1d7bff]/20 via-[#4b4ff0]/15 to-[#7b2ff7]/20 blur-3xl" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-16 items-center">
            <div>
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-400/20 bg-indigo-50/80 dark:bg-indigo-400/10 px-3.5 py-1.5 text-xs sm:text-[13px] font-medium text-indigo-700 dark:text-indigo-200">
                  <span className="relative flex w-2 h-2">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
                  </span>
                  Web design &amp; development studio · India
                </span>
              </Reveal>
              <Reveal delay={0.05}>
                <h1 className="mt-6 text-[2.5rem] leading-[1.08] sm:text-6xl lg:text-[4.1rem] font-extrabold tracking-[-0.035em] text-gray-900 dark:text-white">
                  Websites that turn <span className={gradText}>visitors into customers.</span>
                </h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600 dark:text-gray-400">
                  We design and build fast, modern websites, online stores and web apps for growing businesses, with a fixed quote, milestone payments and a client portal to follow every step.
                </p>
              </Reveal>
              <Reveal delay={0.15}>
                <div className="mt-9 flex flex-col sm:flex-row gap-3">
                  <Link href="/contact" className={primaryBtn}>
                    Get a free consultation <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
                  </Link>
                  <Link href="/portfolio" className={secondaryBtn}>See our work</Link>
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <ul className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {['Fixed quote in writing', 'Pay in milestones', 'You own the code'].map((t) => (
                    <li key={t} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <span className="flex w-5 h-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        <Icon name="check" className="w-3 h-3" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="px-3 sm:px-8 lg:px-0 pt-8 lg:pt-0">
              <HeroVisual />
            </div>
          </div>
        </section>

        {/* ================= SERVICES ================= */}
        <section className="relative py-20 sm:py-28 bg-gray-50/70 dark:bg-[#0a0b11] border-y border-gray-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl">
              <p className={eyebrow}>What we do</p>
              <h2 className={`mt-3 ${sectionTitle}`}>Everything your business needs to grow online</h2>
              <p className="mt-4 text-lg">From your first website to a full custom platform, one team handles design, development, launch and support.</p>
            </Reveal>
            <Stagger className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICES.map((s) => (
                <StaggerItem key={s.title} className="h-full">
                  <Link href={`/services#${s.id}`} className="group relative flex h-full flex-col rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-7 transition-all hover:-translate-y-1 hover:border-indigo-300 dark:hover:border-indigo-400/40 hover:shadow-xl hover:shadow-indigo-500/10">
                    <span className="flex w-12 h-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#1d7bff] to-[#7b2ff7] text-white shadow-lg shadow-indigo-500/25">
                      <Icon name={s.icon} className="w-6 h-6" />
                    </span>
                    <h3 className="mt-6 text-lg font-semibold text-gray-900 dark:text-white">{s.title}</h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed">{s.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff]">
                      Learn more <Icon name="arrow" className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= FEATURED WORK ================= */}
        <section className="py-20 sm:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal className="max-w-2xl">
                <p className={eyebrow}>Featured work</p>
                <h2 className={`mt-3 ${sectionTitle}`}>Real products, live today</h2>
              </Reveal>
              <Reveal>
                <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff] hover:gap-2.5 transition-all">
                  View all projects <Icon name="arrow" className="w-4 h-4" strokeWidth={2} />
                </Link>
              </Reveal>
            </div>

            <Reveal className="mt-12">
              <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-10 lg:gap-14 items-center rounded-3xl border border-gray-200 dark:border-white/10 bg-gradient-to-br from-gray-50 to-white dark:from-white/[0.04] dark:to-transparent p-5 sm:p-8 lg:p-10">
                <a href="https://swasthhub.vercel.app" target="_blank" rel="noopener noreferrer" className="group block rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 bg-white shadow-2xl shadow-indigo-500/10">
                  <div className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 dark:bg-[#151823] border-b border-gray-200 dark:border-white/10">
                    <span className="w-2 h-2 rounded-full bg-red-400" />
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] text-gray-500">swasthhub.vercel.app</span>
                  </div>
                  <Image
                    src="/portfolio/swasthhub.png"
                    alt="SwasthHub telemedicine platform home page"
                    width={1440}
                    height={900}
                    sizes="(min-width: 1024px) 700px, 100vw"
                    className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </a>
                <div>
                  <div className="flex flex-wrap gap-2">
                    {['Web App', 'Healthcare', 'Booking'].map((t) => (
                      <span key={t} className="rounded-full bg-indigo-50 dark:bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-200">{t}</span>
                    ))}
                  </div>
                  <h3 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">SwasthHub: telemedicine platform</h3>
                  <p className="mt-4 text-[15px] leading-relaxed">
                    A healthcare platform where patients search doctors by specialty or symptom, book a slot instantly and consult through secure video calls.
                  </p>
                  <ul className="mt-6 space-y-2.5 text-[15px]">
                    {['Doctor search by specialty & symptom', 'One-click appointment booking', 'Secure online video consultations'].map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-gray-700 dark:text-gray-300">
                        <Icon name="check" className="mt-1 w-4 h-4 shrink-0 text-[#4b4ff0] dark:text-[#8b8cff]" strokeWidth={2.4} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <a href="https://swasthhub.vercel.app" target="_blank" rel="noopener noreferrer" className={`${secondaryBtn} mt-8`}>
                    Visit live site <Icon name="external" className="w-4 h-4" strokeWidth={2} />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section className="py-20 sm:py-28 bg-gray-50/70 dark:bg-[#0a0b11] border-y border-gray-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mx-auto text-center">
              <p className={eyebrow}>How we work</p>
              <h2 className={`mt-3 ${sectionTitle}`}>A simple, transparent process</h2>
              <p className="mt-4 text-lg">You always know what is happening, what it costs and what comes next.</p>
            </Reveal>
            <Stagger className="relative mt-16 grid gap-8 md:grid-cols-5 md:gap-5">
              <div className="hidden md:block absolute top-6 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-indigo-300 dark:via-indigo-400/40 to-transparent" />
              {STEPS.map((s, i) => (
                <StaggerItem key={s.title} className="relative flex md:flex-col md:text-center gap-5 md:gap-0">
                  <span className="relative z-10 flex w-12 h-12 shrink-0 md:mx-auto items-center justify-center rounded-full bg-white dark:bg-[#0f111a] border-2 border-indigo-200 dark:border-indigo-400/30 text-sm font-bold text-[#4b4ff0] dark:text-[#a5a6ff] shadow-sm">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="md:mt-5 font-semibold text-gray-900 dark:text-white">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed">{s.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= WHY US ================= */}
        <section className="py-20 sm:py-28">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[0.9fr_1.4fr] gap-12 lg:gap-16 items-start">
            <Reveal className="lg:sticky lg:top-28">
              <p className={eyebrow}>Why WebClause</p>
              <h2 className={`mt-3 ${sectionTitle}`}>Working with us feels <span className={gradText}>refreshingly easy</span></h2>
              <p className="mt-5 text-lg">
                Most website projects go wrong because of unclear pricing, missed deadlines and no updates. We fixed that with a clear agreement and a client portal that keeps you informed at every step.
              </p>
              <Link href="/about" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4b4ff0] dark:text-[#8b8cff] hover:gap-2.5 transition-all">
                More about us <Icon name="arrow" className="w-4 h-4" strokeWidth={2} />
              </Link>
            </Reveal>
            <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {DIFFERENCE.map((d) => (
                <StaggerItem key={d.title} className="h-full">
                  <div className="h-full rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6">
                    <span className="flex w-10 h-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]">
                      <Icon name={d.icon} className="w-5 h-5" />
                    </span>
                    <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{d.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed">{d.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* ================= STATS + TESTIMONIALS (from CMS) ================= */}
        <CmsProof />

        {/* ================= PRICING TEASER ================= */}
        <section className="py-20 sm:py-28 bg-gray-50/70 dark:bg-[#0a0b11] border-y border-gray-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal className="max-w-2xl mx-auto text-center">
              <p className={eyebrow}>Pricing</p>
              <h2 className={`mt-3 ${sectionTitle}`}>Honest prices, no hidden charges</h2>
              <p className="mt-4 text-lg">Pick a starting point. You get an exact written quote after a free consultation.</p>
            </Reveal>
            <Stagger className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {PLANS.map((p) => (
                <StaggerItem key={p.name} className="h-full">
                  <div className={`relative h-full rounded-2xl p-6 ${p.popular ? 'bg-gradient-to-b from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white shadow-xl shadow-indigo-500/30' : 'border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03]'}`}>
                    {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4b4ff0] shadow">Most popular</span>}
                    <p className={`font-semibold ${p.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{p.name}</p>
                    <p className={`mt-3 text-2xl font-bold tracking-tight ${p.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{p.price}</p>
                    <p className={`mt-2 text-sm ${p.popular ? 'text-white/80' : ''}`}>{p.fit}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-10 text-center">
              <Link href="/pricing" className={secondaryBtn}>Compare all plans</Link>
            </Reveal>
          </div>
        </section>

        {/* ================= TECH ================= */}
        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Reveal>
              <p className="text-sm font-medium text-gray-500">Built with modern, proven technology</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                {TECH.map((t) => (
                  <span key={t} className="rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300">{t}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section className="py-20 sm:py-24 border-t border-gray-100 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[0.8fr_1.4fr] gap-12">
            <Reveal>
              <p className={eyebrow}>FAQ</p>
              <h2 className={`mt-3 ${sectionTitle}`}>Questions, answered</h2>
              <p className="mt-4 text-lg">
                Something else on your mind?{' '}
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#4b4ff0] dark:text-[#8b8cff] underline underline-offset-4">Ask us on WhatsApp</a>.
              </p>
            </Reveal>
            <Reveal delay={0.05} className="divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10">
              {FAQS.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left font-semibold text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden">
                    {q}
                    <span className="flex w-7 h-7 shrink-0 items-center justify-center rounded-full border border-gray-200 dark:border-white/15 text-gray-500 transition-transform group-open:rotate-45">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M12 5v14M5 12h14" strokeLinecap="round" /></svg>
                    </span>
                  </summary>
                  <p className="mt-3 pr-12 text-[15px] leading-relaxed">{a}</p>
                </details>
              ))}
            </Reveal>
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: FAQS.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
              }),
            }}
          />
        </section>

        <CtaBanner />
      </main>

      <Footer />
    </MotionRoot>
  );
}
