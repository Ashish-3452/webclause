import Icon from '../../components/home/Icon';
import { Reveal } from '../../components/home/Motion';
import { SiteShell, PageHero } from '../../components/site/Blocks';
import ContactForm from '../../components/site/ContactForm';
import { WHATSAPP, PHONE_LINK, container } from '../../components/site/ui';
import agency from '../../backend/config/agency';

export const metadata = {
  title: 'Contact: Get a Free Website Consultation',
  description: 'Tell us about your website or app project. Free consultation and a fixed written quote within one working day.',
  alternates: { canonical: '/contact' },
};

const NEXT = [
  ['We call you', 'Within one working day, to understand your business, goals and budget.'],
  ['You get a written quote', 'Exact scope, price, timeline and milestones, with no obligation.'],
  ['We start building', 'Once you sign and pay the advance, you can follow progress in your client portal.'],
];

export default async function ContactPage({ searchParams }) {
  const q = await searchParams;
  const one = (v) => (typeof v === 'string' ? v.slice(0, 60) : '');
  const channels = [
    { icon: 'chat', label: 'WhatsApp', value: 'Chat with us', href: WHATSAPP, external: true },
    { icon: 'phone', label: 'Call', value: agency.phone, href: PHONE_LINK },
    { icon: 'mail', label: 'Email', value: agency.email, href: `mailto:${agency.email}` },
  ];

  return (
    <SiteShell>
      <PageHero
        label="Contact"
        title="Let's build something"
        highlight="great together"
        text="Tell us about your project. You get a free consultation and a fixed written quote, with no obligation."
      />

      <section className="pb-24 sm:pb-28">
        <div className={`${container} grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-8 lg:gap-10 items-start`}>
          <Reveal className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-6 sm:p-10 shadow-xl shadow-indigo-500/5">
            <ContactForm service={one(q.service)} plan={one(q.plan)} />
          </Reveal>

          <div className="space-y-6">
            <Reveal delay={0.05} className="rounded-3xl bg-[#0b0c14] p-7 sm:p-8 text-gray-300 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4b4ff0]/30 blur-3xl" />
              <h2 className="relative text-lg font-semibold text-white">What happens next</h2>
              <ol className="relative mt-6 space-y-6">
                {NEXT.map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">{i + 1}</span>
                    <div>
                      <p className="font-medium text-white">{t}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-400">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal delay={0.1} className="rounded-3xl border border-gray-200 dark:border-white/10 bg-white dark:bg-white/[0.03] p-3">
              {channels.map((c) => (
                <a key={c.label} href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.04]">
                  <span className="flex w-11 h-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-400/10 text-[#4b4ff0] dark:text-[#a5a6ff]">
                    <Icon name={c.icon} className="w-5 h-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-gray-500">{c.label}</span>
                    <span className="block truncate font-semibold text-gray-900 dark:text-white">{c.value}</span>
                  </span>
                  <Icon name="arrow" className="w-4 h-4 text-gray-400 transition-transform group-hover:translate-x-1" strokeWidth={2} />
                </a>
              ))}
              <p className="px-4 pt-2 pb-3 text-xs text-gray-500">{agency.address}</p>
            </Reveal>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
