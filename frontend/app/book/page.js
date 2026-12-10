import Link from 'next/link';
import Icon from '../../components/home/Icon';
import { Reveal } from '../../components/home/Motion';
import { SiteShell, PageHero } from '../../components/site/Blocks';
import BookingForm from '../../components/site/BookingForm';
import { PLANS, WHATSAPP, primaryBtn, secondaryBtn, container } from '../../components/site/ui';
import booking from '../../backend/config/booking';
import razorpay from '../../backend/utils/razorpay';

export const dynamic = 'force-dynamic'; // availability and amounts come from .env at runtime

export const metadata = {
  title: 'Book Your Website Project Online',
  description: 'Reserve your website project with a small refundable advance. It is deducted from your final price, and we call you within one working day.',
  alternates: { canonical: '/book' },
};

const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export default async function BookPage({ searchParams }) {
  const q = await searchParams;
  const initialPlan = typeof q.plan === 'string' ? q.plan.slice(0, 40) : '';
  const enabled = booking.switchedOn() && razorpay.isEnabled();
  const plans = PLANS.map((p) => ({ name: p.name, price: p.price, fit: p.fit, popular: Boolean(p.popular), advance: booking.advanceFor(p.name) })).filter((p) => p.advance);
  const advances = [...new Set(plans.map((p) => p.advance))];
  const advanceText = advances.length === 1 ? inr(advances[0]) : `from ${inr(Math.min(...advances))}`;

  const points = [
    ['card', `Pay ${advanceText} now`, 'A small advance reserves your slot. It is deducted from your final project price.'],
    ['chat', 'We call you in 1 working day', 'To understand your business and what the website must do.'],
    ['doc', 'Fixed price in writing', 'You get an agreement with the exact price and milestones before work starts.'],
    ['shield', 'Fully refundable', 'Cancel before work starts and you get the whole advance back.'],
  ];

  return (
    <SiteShell>
      <PageHero
        label="Book online"
        title="Book your website"
        highlight="in two minutes"
        text="Choose a plan, pay a small refundable advance and we take it from there. Prefer to talk first? A free consultation is always available."
      />

      <section className="pb-24 sm:pb-28">
        <div className={`${container} grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-10 items-start`}>
          <Reveal className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-10 shadow-xl shadow-indigo-500/5">
            {enabled ? (
              <BookingForm plans={plans} initialPlan={initialPlan} testMode={razorpay.isTestMode()} />
            ) : (
              <div className="flex min-h-[360px] flex-col items-center justify-center text-center px-4">
                <span className="flex w-14 h-14 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]">
                  <Icon name="card" className="w-7 h-7" />
                </span>
                <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">Online booking is opening soon</h2>
                <p className="mt-2 max-w-sm text-[15px]">Meanwhile, send us your requirements or message us on WhatsApp and we will reply within one working day.</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href={`/contact${initialPlan ? `?plan=${encodeURIComponent(initialPlan)}` : ''}`} className={primaryBtn}>Get a free quote</Link>
                  <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className={secondaryBtn}>WhatsApp us</a>
                </div>
              </div>
            )}
          </Reveal>

          <Reveal delay={0.05} className="rounded-3xl bg-[#0b0c14] p-7 sm:p-8 text-gray-300 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4b4ff0]/30 blur-3xl" />
            <h2 className="relative text-lg font-semibold text-white">How booking works</h2>
            <ul className="relative mt-6 space-y-6">
              {points.map(([icon, t, d]) => (
                <li key={t} className="flex gap-4">
                  <span className="flex w-9 h-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#a5a6ff]">
                    <Icon name={icon} className="w-[18px] h-[18px]" />
                  </span>
                  <div>
                    <p className="font-medium text-white">{t}</p>
                    <p className="mt-1 text-sm leading-relaxed text-gray-400">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="relative mt-8 border-t border-white/10 pt-6 text-sm text-gray-400">
              Not sure which plan fits?{' '}
              <Link href="/contact" className="font-semibold text-white underline underline-offset-4">Get a free consultation</Link> instead.
            </p>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
