import Link from 'next/link';
import Icon from '../../components/home/Icon';
import { Reveal, Stagger, StaggerItem } from '../../components/home/Motion';
import { SiteShell, PageHero, CtaBanner } from '../../components/site/Blocks';
import booking from '../../backend/config/booking';
import razorpay from '../../backend/utils/razorpay';
import { PLANS, WHATSAPP, sectionTitle, eyebrow, card, altSection, container } from '../../components/site/ui';

export const metadata = {
  title: 'Pricing: Website Design & Development Packages',
  description: 'Clear website packages from ₹2,500. Fixed written quote, milestone payments by UPI, card or net banking, and a GST invoice for every payment.',
  alternates: { canonical: '/pricing' },
};

export const dynamic = 'force-dynamic'; // the Book now buttons depend on .env at runtime

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const PAYMENT_STEPS = [
  ['doc', 'Agree the scope', 'You get a written agreement with the exact price, deliverables and milestones. Nothing starts until you sign.'],
  ['card', 'Pay an advance', 'A part of the price to start work, paid online by UPI, card or net banking, or by bank transfer.'],
  ['chart', 'Pay as we deliver', 'The balance is split across milestones, due only when each stage is ready for your review.'],
  ['key', 'Launch & handover', 'Final payment before go-live. Then the website, code and all logins are yours.'],
];

const PRICING_FAQS = [
  ['Why is the price a range?', 'The final price depends on the number of pages, features and content. After a free consultation you get one fixed price in writing, and it does not change unless you ask for extra work.'],
  ['Are domain and hosting included?', 'Domain and hosting are billed by the provider at their actual cost, so you own the accounts. We help you buy and set them up. Some plans include the first setup for free.'],
  ['Is GST charged?', 'If GST applies, it is shown clearly on your quote and invoice. There are no hidden charges.'],
  ['What if I need changes later?', 'Small fixes are free during the support period. Bigger changes are quoted separately, and maintenance plans are available for regular updates.'],
];

export default function PricingPage() {
  const bookable = booking.switchedOn() && razorpay.isEnabled();
  return (
    <SiteShell>
      <PageHero
        label="Pricing"
        title="Honest prices,"
        highlight="no hidden charges"
        text="Choose a starting point. After a free consultation you get one fixed price in writing, and you pay in milestones as the work is delivered."
      >
        <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-700 dark:text-gray-300">
          {['Free consultation', 'Fixed written quote', 'Pay in milestones', 'GST invoice'].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Icon name="check" className="w-4 h-4 text-emerald-500" strokeWidth={2.6} /> {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <section className="pb-20 sm:pb-28">
        <div className={container}>
          <Stagger className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
            {PLANS.map((p) => (
              <StaggerItem key={p.name} className="h-full">
                <div className={`relative flex h-full flex-col rounded-2xl p-7 ${p.popular ? 'bg-[#0b0c14] text-gray-300 ring-2 ring-[#4b4ff0] shadow-2xl shadow-indigo-500/25' : card}`}>
                  {p.popular && (
                    <span className="absolute -top-3 left-7 rounded-full bg-gradient-to-r from-[#1d7bff] to-[#7b2ff7] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">Most popular</span>
                  )}
                  <p className={`text-lg font-semibold ${p.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{p.name}</p>
                  <p className="mt-1 text-sm">{p.fit}</p>
                  <p className={`mt-6 text-[1.7rem] font-bold tracking-tight ${p.popular ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{p.price}</p>
                  <p className="text-xs text-gray-500">One-time project price</p>
                  <Link
                    href={bookable ? `/book?plan=${encodeURIComponent(p.name)}` : `/contact?plan=${encodeURIComponent(p.name)}`}
                    className={`mt-6 inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 ${p.popular ? 'text-white bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] shadow-lg shadow-indigo-500/30' : 'text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/30'}`}
                  >
                    {bookable ? 'Book now' : 'Get a quote'} <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
                  </Link>
                  {bookable && (
                    <p className="mt-2.5 text-center text-xs leading-5 text-gray-500">
                      {inr(booking.advanceFor(p.name))} refundable advance
                      <br />
                      <Link href={`/contact?plan=${encodeURIComponent(p.name)}`} className={`font-medium underline underline-offset-2 ${p.popular ? 'text-gray-300 hover:text-white' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'}`}>or get a free quote first</Link>
                    </p>
                  )}
                  <ul className={`mt-7 pt-7 border-t space-y-3 text-sm ${p.popular ? 'border-white/10' : 'border-gray-100 dark:border-white/10'}`}>
                    {p.features.map((f) => (
                      <li key={f} className={`flex items-start gap-2.5 ${p.popular ? 'text-gray-200' : 'text-gray-700 dark:text-gray-300'}`}>
                        <Icon name="check" className={`mt-0.5 w-4 h-4 shrink-0 ${p.popular ? 'text-[#a5a6ff]' : 'text-[#4b4ff0] dark:text-[#8b8cff]'}`} strokeWidth={2.4} />
                        {f}
                      </li>
                    ))}
                    {p.excluded.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-gray-400 dark:text-gray-500 line-through decoration-gray-300 dark:decoration-gray-600">
                        <span className="mt-0.5 w-4 h-4 shrink-0 text-center leading-4">–</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal className="mt-10">
            <div className={`${card} flex flex-col md:flex-row items-start md:items-center justify-between gap-5 p-6 sm:p-8`}>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Need something bigger or different?</p>
                <p className="mt-1 text-[15px]">Custom platforms, SaaS products and integrations are quoted on scope. Tell us what you need.</p>
              </div>
              <Link href="/contact?plan=Custom" className="shrink-0 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-gray-900 dark:text-white border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/30 transition-colors">
                Request a custom quote <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={`py-20 sm:py-28 ${altSection}`}>
        <div className={container}>
          <Reveal className="max-w-2xl mx-auto text-center">
            <p className={eyebrow}>How payment works</p>
            <h2 className={`mt-3 ${sectionTitle}`}>You pay step by step, as work is delivered</h2>
          </Reveal>
          <Stagger className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PAYMENT_STEPS.map(([icon, title, text], i) => (
              <StaggerItem key={title} className="h-full">
                <div className={`${card} h-full p-6`}>
                  <div className="flex items-center justify-between">
                    <span className="flex w-10 h-10 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]">
                      <Icon name={icon} className="w-5 h-5" />
                    </span>
                    <span className="text-sm font-semibold text-gray-300 dark:text-gray-600">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{text}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
          <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm">
            <span className="flex items-center gap-2"><Icon name="shield" className="w-4 h-4 text-emerald-500" /> Secure payments via Razorpay</span>
            <Link href="/refund-policy" className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-white">Refund policy</Link>
            <Link href="/terms-and-conditions" className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-white">Terms</Link>
          </Reveal>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className={`${container} grid grid-cols-1 lg:grid-cols-[0.8fr_1.4fr] gap-12`}>
          <Reveal>
            <p className={eyebrow}>Pricing FAQ</p>
            <h2 className={`mt-3 ${sectionTitle}`}>Good to know</h2>
            <p className="mt-4 text-lg">
              Have another question?{' '}
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#4b4ff0] dark:text-[#8b8cff] underline underline-offset-4">Ask us on WhatsApp</a>.
            </p>
          </Reveal>
          <Reveal delay={0.05} className="divide-y divide-gray-200 dark:divide-white/10 border-y border-gray-200 dark:border-white/10">
            {PRICING_FAQS.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-semibold text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden">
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
      </section>

      <CtaBanner title="Get your exact price in writing" text="Share your requirements and get a free consultation and a fixed quote, with no obligation." />
    </SiteShell>
  );
}
