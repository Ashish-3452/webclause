'use client';

import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Link from 'next/link';
import Script from 'next/script';
import dynamic from 'next/dynamic';

const Footer = dynamic(() => import('../components/Footer'), { ssr: false });

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Home() {
  const [hero, setHero] = useState(null);
  const [stats, setStats] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCMSData = async () => {
      try {
        const [heroRes, statsRes, servicesRes, testimonialsRes, blogsRes] = await Promise.all([
          fetch(`${API}/cms/hero`),
          fetch(`${API}/cms/stats`),
          fetch(`${API}/cms/services`),
          fetch(`${API}/cms/testimonials`),
          fetch(`${API}/blog`),
        ]);

        const heroData = await heroRes.json();
        const statsData = await statsRes.json();
        const servicesData = await servicesRes.json();
        const testimonialsData = await testimonialsRes.json();
        const blogsData = await blogsRes.json();

        setHero(heroData.data);
        setStats(statsData.data?.stats || []);
        setServices(servicesData.data?.services || []);
        setTestimonials(testimonialsData.data?.testimonials || []);
        setBlogs(Array.isArray(blogsData) ? blogsData.slice(0, 3) : []);
      } catch (err) {
        console.warn('CMS data not available, using defaults');
      } finally {
        setLoading(false);
      }
    };
    fetchCMSData();
  }, []);

  const defaultHero = {
    heading: 'We Build Digital Excellence',
    subheading: 'Transform your business with cutting-edge web solutions. Custom development, stunning design, and proven results.',
    buttonText: 'Start Your Project',
    buttonLink: '/contact',
  };

  const h = hero || defaultHero;

  // Tech stack data
  const techStack = [
    { name: 'React', icon: '⚛️' },
    { name: 'Next.js', icon: '▲' },
    { name: 'Node.js', icon: '💚' },
    { name: 'MongoDB', icon: '🍃' },
    { name: 'Tailwind CSS', icon: '🎨' },
    { name: 'TypeScript', icon: '📘' },
    { name: 'Express', icon: '🚂' },
    { name: 'AWS', icon: '☁️' },
  ];

  // Process steps
  const processSteps = [
    { step: '01', title: 'Discovery', desc: 'We understand your goals, target audience, and requirements.', icon: '🔍' },
    { step: '02', title: 'Planning', desc: 'We create a detailed roadmap with wireframes and architecture.', icon: '📋' },
    { step: '03', title: 'Design', desc: 'Our designers craft stunning, user-friendly interfaces.', icon: '🎨' },
    { step: '04', title: 'Development', desc: 'Clean code, modern frameworks, pixel-perfect implementation.', icon: '⚙️' },
    { step: '05', title: 'Testing', desc: 'Rigorous QA to ensure everything works flawlessly.', icon: '✅' },
    { step: '06', title: 'Launch', desc: 'Deploy, monitor, and provide ongoing support.', icon: '🚀' },
  ];

  // FAQ data
  const faqs = [
    { q: 'How long does it take to build a website?', a: 'Typically 2-6 weeks depending on complexity. A landing page takes 1 week, while a custom web app may take 6-8 weeks.' },
    { q: 'Do you provide hosting and domain?', a: 'Yes! We help you set up hosting, domain, SSL certificates, and everything needed to go live.' },
    { q: 'Can you redesign my existing website?', a: 'Absolutely! We can modernize your current site while preserving your existing content and SEO rankings.' },
    { q: 'Do you offer maintenance after launch?', a: 'Yes, we offer ongoing maintenance packages including updates, backups, security monitoring, and content changes.' },
    { q: 'What technologies do you use?', a: 'We specialize in React, Next.js, Node.js, MongoDB, Tailwind CSS, and other modern frameworks for fast, scalable websites.' },
  ];

  return (
    <>
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-HW3V7DBMRQ" strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', 'G-HW3V7DBMRQ');`}
      </Script>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1555747509325473');fbq('track','PageView');`}
      </Script>

      <Loader />
      <Header />

      <main className="bg-white dark:bg-[#0B0C10] transition-colors duration-300">
        {/* ========== HERO SECTION ========== */}
        <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-20 md:pt-16 md:pb-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#0B0C10] dark:to-[#0B0C10] overflow-hidden">
          <div className="absolute top-0 right-0 w-[300px] h-[300px] sm:w-[600px] sm:h-[600px] bg-blue-500/5 dark:bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[200px] h-[200px] sm:w-[400px] sm:h-[400px] bg-purple-500/5 dark:bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-full text-amber-700 dark:text-amber-400 text-[10px] sm:text-xs font-medium mb-4 sm:mb-6">
              <span className="text-sm sm:text-base">⚡</span>
              <span className="hidden xs:inline">Your Trusted Digital Partner</span>
              <span className="xs:hidden">Trusted Partner</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white mb-3 sm:mb-4 leading-tight px-2">
              <span className="block sm:inline">{h.heading?.split(' ').slice(0, -2).join(' ')}</span>{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                {h.heading?.split(' ').slice(-2).join(' ')}
              </span>
            </h1>

            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm md:text-base max-w-lg sm:max-w-xl mx-auto mb-6 sm:mb-8 px-2">
              {h.subheading}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 px-2">
              <Link href={h.buttonLink} className="w-full sm:w-auto px-5 sm:px-8 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm sm:text-base font-semibold rounded-lg transition-all duration-300 shadow-sm active:scale-95">
                {h.buttonText}
              </Link>
              <Link href="/portfolio" className="w-full sm:w-auto px-5 sm:px-8 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm sm:text-base font-semibold rounded-lg hover:border-blue-500 dark:hover:border-cyan-500 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors active:scale-95">
                View Our Work
              </Link>
            </div>
          </div>
        </section>

        {/* ========== STATS SECTION ========== */}
        {stats.length > 0 && (
          <section className="relative -mt-6 sm:-mt-8 pb-12 sm:pb-16">
            <div className="max-w-5xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
                {stats.map((stat, i) => (
                  <div key={i} className="bg-white dark:bg-[#12141C] rounded-lg sm:rounded-xl p-3 sm:p-5 text-center border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none">
                    <div className="text-xl sm:text-2xl md:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500 mb-0.5 sm:mb-1">{stat.value}</div>
                    <div className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== TRUSTED BY SECTION ========== */}
        <section className="py-8 sm:py-12 border-t border-gray-100 dark:border-gray-800/50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
            <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-6">Trusted By Innovative Companies</p>
            <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-8 items-center opacity-50">
              {['TechCorp', 'StartupHub', 'DigitalX', 'CloudNet', 'DataFlow', 'WebPro'].map((name) => (
                <div key={name} className="text-lg sm:text-xl font-bold text-gray-400 dark:text-gray-600">{name}</div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== SERVICES SECTION ========== */}
        {services.length > 0 && (
          <section className="py-12 sm:py-16 md:py-20 bg-gray-50 dark:bg-[#0A0B10]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
                  Our <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Services</span>
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-xl mx-auto">Comprehensive digital solutions to help your business thrive online.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                {services.map((s, i) => (
                  <div key={i} className="bg-white dark:bg-[#12141C] rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/50 transition-all duration-300 p-4 sm:p-6 text-center group active:scale-[0.98]">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-cyan-500/10 dark:to-blue-500/10 flex items-center justify-center text-blue-600 dark:text-cyan-400 text-lg sm:text-xl font-bold group-hover:scale-110 transition-transform">{i + 1}</div>
                    <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-2">{s.title}</h3>
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== HOW WE WORK / PROCESS ========== */}
        <section className="py-12 sm:py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
                How We <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Work</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-xl mx-auto">Our proven 6-step process to deliver exceptional results.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
              {processSteps.map((step, i) => (
                <div key={i} className="relative text-center group">
                  {/* Connector Line */}
                  {i < processSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-8 left-[60%] w-full h-[2px] bg-gradient-to-r from-blue-300 to-purple-300 dark:from-cyan-500/50 dark:to-blue-500/50"></div>
                  )}
                  <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-cyan-500/10 dark:to-blue-500/10 flex items-center justify-center text-2xl sm:text-3xl group-hover:scale-110 transition-transform">
                    {step.icon}
                  </div>
                  <div className="text-[10px] sm:text-xs font-bold text-blue-600 dark:text-cyan-400 mb-1">{step.step}</div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mb-1">{step.title}</h3>
                  <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== TECHNOLOGY STACK ========== */}
        <section className="py-12 sm:py-16 bg-gray-50 dark:bg-[#0A0B10]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
                Our <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Tech Stack</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-xl mx-auto">Modern technologies we use to build powerful solutions.</p>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-3 sm:gap-4">
              {techStack.map((tech) => (
                <div key={tech.name} className="text-center group">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-2 rounded-xl bg-white dark:bg-[#12141C] border border-gray-200 dark:border-gray-800 flex items-center justify-center text-xl sm:text-2xl group-hover:scale-110 group-hover:border-blue-300 dark:group-hover:border-cyan-500/50 transition-all duration-300 shadow-sm">
                    {tech.icon}
                  </div>
                  <span className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== LATEST BLOG POSTS ========== */}
        {blogs.length > 0 && (
          <section className="py-12 sm:py-16 md:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row items-center justify-between mb-8 sm:mb-10">
                <div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
                    Latest <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Insights</span>
                  </h2>
                  <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Tips and trends from our experts.</p>
                </div>
                <Link href="/blog" className="mt-4 sm:mt-0 inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 transition-colors">
                  View All Posts →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
                {blogs.map((b) => (
                  <Link key={b._id} href={`/blog/view?id=${b._id}`} className="group bg-white dark:bg-[#12141C] rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/50 transition-all duration-300 overflow-hidden flex flex-col">
                    {b.coverImage && (
                      <div className="relative w-full h-36 sm:h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img src={b.coverImage} alt={b.title} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    )}
                    <div className="p-4 sm:p-5 flex flex-col flex-1">
                      <span className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 mb-2">{new Date(b.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">{b.title}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 line-clamp-2 flex-1">{b.excerpt || b.content?.replace(/<[^>]*>/g, '').substring(0, 100)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== TESTIMONIALS ========== */}
        {testimonials.length > 0 && (
          <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-blue-600 to-purple-600 dark:from-[#12141C] dark:to-[#0B0C10] relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10 dark:bg-cyan-500/5"></div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-8 sm:mb-10">
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-2 sm:mb-3">What Our Clients Say</h2>
                <p className="text-blue-100 dark:text-gray-400 text-xs sm:text-sm max-w-xl mx-auto">We take pride in delivering exceptional results.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
                {testimonials.map((t, i) => (
                  <div key={i} className="bg-white/10 backdrop-blur-sm dark:bg-white/5 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-white/20 dark:border-white/10">
                    <div className="flex gap-0.5 sm:gap-1 mb-2 sm:mb-3">
                      {[...Array(5)].map((_, j) => (
                        <svg key={j} className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                      ))}
                    </div>
                    <p className="text-white text-xs sm:text-sm italic mb-3 sm:mb-4">"{t.quote}"</p>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 dark:bg-cyan-500/20 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold flex-shrink-0">{t.author?.charAt(0)}</div>
                      <div className="min-w-0">
                        <div className="text-white text-[11px] sm:text-xs font-semibold truncate">{t.author}</div>
                        <div className="text-blue-200 dark:text-gray-400 text-[9px] sm:text-[10px] truncate">{t.company}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== FAQ SECTION ========== */}
        <section className="py-12 sm:py-16 md:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
                Frequently Asked <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Questions</span>
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">Everything you need to know about our services.</p>
            </div>
            <div className="space-y-3 sm:space-y-4">
              {faqs.map((faq, i) => (
                <details key={i} className="group bg-white dark:bg-[#12141C] rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none overflow-hidden">
                  <summary className="flex items-center justify-between p-4 sm:p-5 cursor-pointer text-sm sm:text-base font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">
                    {faq.q}
                    <svg className="w-5 h-5 flex-shrink-0 ml-2 group-open:rotate-180 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-[11px] sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ========== CTA SECTION ========== */}
        <section className="py-12 sm:py-16 md:py-20 bg-gray-50 dark:bg-[#0A0B10]">
          <div className="max-w-3xl mx-auto text-center px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
              Ready to Build Your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">Dream Project?</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mb-6 sm:mb-8">Let's discuss your ideas and create something amazing together.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3">
              <Link href="/contact" className="w-full sm:w-auto px-5 sm:px-8 py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm sm:text-base font-semibold rounded-lg transition-all duration-300 shadow-sm active:scale-95">
                Get Free Consultation
              </Link>
              <a href="https://wa.me/917061571706" target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-5 sm:px-8 py-2.5 sm:py-3 border border-green-500 text-green-600 dark:text-green-400 text-sm sm:text-base font-semibold rounded-lg hover:bg-green-500 hover:text-white dark:hover:bg-green-500 dark:hover:text-white transition-colors active:scale-95 text-center">
                💬 Chat on WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}