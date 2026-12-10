import Link from 'next/link';
import Header from '../Header';
import Footer from '../Footer';
import Icon from '../home/Icon';
import { MotionRoot, Reveal } from '../home/Motion';
import agency from '../../backend/config/agency';
import { WHATSAPP, primaryBtn, eyebrow, gradText } from './ui';

// Header + page body + footer, with the shared background and animation settings
export function SiteShell({ children }) {
  return (
    <MotionRoot>
      <Header />
      <main className="overflow-x-clip bg-white dark:bg-[#07080c] text-gray-600 dark:text-gray-400">{children}</main>
      <Footer />
    </MotionRoot>
  );
}

// Page intro with grid backdrop. `title` may contain a highlighted part via `highlight`.
export function PageHero({ label, title, highlight, text, children }) {
  return (
    <section className="relative pt-14 sm:pt-20 pb-14 sm:pb-20">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.07)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,#000_40%,transparent_100%)]" />
        <div className="absolute -top-48 left-1/2 -translate-x-1/2 w-[860px] h-[460px] rounded-full bg-gradient-to-r from-[#1d7bff]/15 via-[#4b4ff0]/12 to-[#7b2ff7]/15 blur-3xl" />
      </div>
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <Reveal>
          <p className={eyebrow}>{label}</p>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.1] tracking-[-0.03em] text-gray-900 dark:text-white">
            {title} {highlight && <span className={gradText}>{highlight}</span>}
          </h1>
        </Reveal>
        {text && (
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed">{text}</p>
          </Reveal>
        )}
        {children && <Reveal delay={0.15}>{children}</Reveal>}
      </div>
    </section>
  );
}

// Dark closing call-to-action used at the bottom of every marketing page
export function CtaBanner({ title = 'Ready to grow your business online?', text = 'Tell us about your project. You get a free consultation and a written quote, with no obligation.' }) {
  return (
    <section className="pb-24 sm:pb-28 px-4 sm:px-6 lg:px-8">
      <Reveal className="relative max-w-6xl mx-auto overflow-hidden rounded-[2rem] bg-[#0b0c14] px-6 py-16 sm:px-16 sm:py-20 text-center">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#1d7bff]/35 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 w-[420px] h-[420px] rounded-full bg-[#7b2ff7]/35 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
        </div>
        <div className="relative">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">{title}</h2>
          <p className="mt-5 max-w-xl mx-auto text-lg text-gray-300">{text}</p>
          <div className="mt-9 flex flex-col sm:flex-row justify-center gap-3">
            <Link href="/contact" className={primaryBtn}>
              Get a free consultation <Icon name="arrow" className="w-4 h-4" strokeWidth={2.2} />
            </Link>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold text-white border border-white/20 bg-white/5 hover:bg-white/10 transition-all">
              <Icon name="chat" className="w-5 h-5" /> Chat on WhatsApp
            </a>
          </div>
          <p className="mt-6 text-sm text-gray-400">We reply within one working day · {agency.phone}</p>
        </div>
      </Reveal>
    </section>
  );
}
