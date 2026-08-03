'use client';

import { useState, useEffect } from 'react';
import Header from '../components/Header';
import Loader from '../components/Loader';
import Link from 'next/link';
import Script from 'next/script';
import dynamic from 'next/dynamic';

const Footer = dynamic(() => import('../components/Footer'), { ssr: false });
const FloatingButtons = dynamic(() => import('../components/FloatingButtons'), { ssr: false });
const ExitPopup = dynamic(() => import('../components/ExitPopup'), { ssr: false });

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Home() {
  const [hero, setHero] = useState(null);
  const [stats, setStats] = useState([]);
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCMSData = async () => {
      try {
        const [heroRes, statsRes, servicesRes, testimonialsRes] = await Promise.all([
          fetch(`${API}/cms/hero`),
          fetch(`${API}/cms/stats`),
          fetch(`${API}/cms/services`),
          fetch(`${API}/cms/testimonials`),
        ]);

        const heroData = await heroRes.json();
        const statsData = await statsRes.json();
        const servicesData = await servicesRes.json();
        const testimonialsData = await testimonialsRes.json();

        setHero(heroData.data);
        setStats(statsData.data?.stats || []);
        setServices(servicesData.data?.services || []);
        setTestimonials(testimonialsData.data?.testimonials || []);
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
      <ExitPopup />
      <FloatingButtons />

      <main className="bg-white dark:bg-[#0B0C10] transition-colors duration-300">
        {/* ========== HERO SECTION ========== */}
        <section className="relative pt-6 pb-16 md:pt-12 md:pb-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#0B0C10] dark:to-[#0B0C10] overflow-hidden">
          {/* Background Decorations */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/5 dark:bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 dark:bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative max-w-4xl mx-auto px-4 text-center">
            {/* Trust Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-full text-amber-700 dark:text-amber-400 text-xs font-medium mb-6">
              <span className="text-base">⚡</span>
              Your Trusted Digital Partner
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white mb-4 leading-tight">
              {h.heading?.split(' ').slice(0, -2).join(' ')}{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                {h.heading?.split(' ').slice(-2).join(' ')}
              </span>
            </h1>

            <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base max-w-xl mx-auto mb-8">
              {h.subheading}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={h.buttonLink}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm font-semibold rounded-lg transition-all duration-300 shadow-sm"
              >
                {h.buttonText}
              </Link>
              <Link
                href="/portfolio"
                className="px-6 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-lg hover:border-blue-500 dark:hover:border-cyan-500 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors"
              >
                View Our Work
              </Link>
            </div>
          </div>
        </section>

        {/* ========== STATS SECTION ========== */}
        {stats.length > 0 && (
          <section className="relative -mt-8 pb-16">
            <div className="max-w-5xl mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-[#12141C] rounded-xl p-5 text-center border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none"
                  >
                    <div className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500 mb-1">
                      {stat.value}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== SERVICES SECTION ========== */}
        {services.length > 0 && (
          <section className="py-16 bg-gray-50 dark:bg-[#0A0B10]">
            <div className="max-w-7xl mx-auto px-4">
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
                  Our{' '}
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                    Services
                  </span>
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xl mx-auto">
                  Comprehensive digital solutions to help your business thrive online.
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {services.map((s, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-[#12141C] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/50 transition-all duration-300 p-6 text-center group"
                  >
                    <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-cyan-500/10 dark:to-blue-500/10 flex items-center justify-center text-blue-600 dark:text-cyan-400 text-xl font-bold group-hover:scale-110 transition-transform">
                      {i + 1}
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-2">{s.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== TESTIMONIALS SECTION ========== */}
        {testimonials.length > 0 && (
          <section className="py-16 bg-gradient-to-br from-blue-600 to-purple-600 dark:from-[#12141C] dark:to-[#0B0C10] relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10 dark:bg-cyan-500/5"></div>
            <div className="relative max-w-7xl mx-auto px-4">
              <div className="text-center mb-10">
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-3">What Our Clients Say</h2>
                <p className="text-blue-100 dark:text-gray-400 text-sm max-w-xl mx-auto">We take pride in delivering exceptional results.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {testimonials.map((t, i) => (
                  <div
                    key={i}
                    className="bg-white/10 backdrop-blur-sm dark:bg-white/5 p-6 rounded-2xl border border-white/20 dark:border-white/10"
                  >
                    <div className="flex gap-1 mb-3">
                      {[...Array(5)].map((_, j) => (
                        <svg key={j} xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-white text-sm italic mb-4">"{t.quote}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-white/20 dark:bg-cyan-500/20 flex items-center justify-center text-white text-xs font-bold">
                        {t.author?.charAt(0)}
                      </div>
                      <div>
                        <div className="text-white text-xs font-semibold">{t.author}</div>
                        <div className="text-blue-200 dark:text-gray-400 text-[10px]">{t.company}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== CTA SECTION ========== */}
        <section className="py-16 bg-white dark:bg-[#0B0C10]">
          <div className="max-w-2xl mx-auto text-center px-4">
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-3">
              Ready to Build Your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                Dream Project?
              </span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">
              Let's discuss your ideas and create something amazing together.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/contact"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm font-semibold rounded-lg transition-all duration-300 shadow-sm"
              >
                Get Free Consultation
              </Link>
              <a
                href="https://wa.me/917061571706"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-2.5 border border-green-500 text-green-600 dark:text-green-400 text-sm font-semibold rounded-lg hover:bg-green-500 hover:text-white dark:hover:bg-green-500 dark:hover:text-white transition-colors"
              >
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