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
    heading: 'WebClause',
    subheading: 'We build websites that grow your business.',
    buttonText: 'Get Started',
    buttonLink: '/contact',
  };

  const h = hero || defaultHero;

  return (
    <>
      {/* Google Analytics & Meta Pixel */}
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

      <main className="bg-white">
        {/* ========== HERO SECTION ========== */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
          {/* बैकग्राउंड डेकोरेशन */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
          <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>

          <div className="relative max-w-7xl mx-auto px-4 py-24 md:py-36">
            <div className="text-center max-w-4xl mx-auto">
              {/* बैज */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-6 animate-fade-in">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                Your Trusted Digital Partner
              </div>

              {/* मेन हेडिंग */}
              <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 leading-tight">
                {h.heading?.split(' ').slice(0, -1).join(' ')}{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                  {h.heading?.split(' ').slice(-1)}
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                {h.subheading}
              </p>

              {/* CTA बटन्स */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href={h.buttonLink}
                  className="group relative px-8 py-4 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
                >
                  <span className="relative z-10">{h.buttonText}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </Link>
                <Link
                  href="/portfolio"
                  className="px-8 py-4 rounded-full border-2 border-gray-300 text-gray-700 font-semibold hover:border-blue-500 hover:text-blue-600 transition-all duration-300"
                >
                  View Our Work
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ========== STATS SECTION ========== */}
        {stats.length > 0 && (
          <section className="relative -mt-16 pb-16">
            <div className="max-w-5xl mx-auto px-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className="group bg-white rounded-2xl p-6 text-center shadow-xl shadow-gray-200/50 border border-gray-100 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-200 transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
                      {stat.value}
                    </div>
                    <div className="text-gray-600 font-medium text-sm">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== SERVICES SECTION ========== */}
        {services.length > 0 && (
          <section className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
                  Our{' '}
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                    Services
                  </span>
                </h2>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Comprehensive digital solutions to help your business thrive online.
                </p>
              </div>
              <div className="grid md:grid-cols-3 gap-8">
                {services.map((s, i) => (
                  <div
                    key={i}
                    className="group bg-white p-8 rounded-2xl shadow-lg shadow-gray-200/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-2 border border-gray-100"
                  >
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-2xl mb-6 group-hover:scale-110 transition-transform duration-300">
                      {i + 1}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">{s.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{s.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== TESTIMONIALS SECTION ========== */}
        {testimonials.length > 0 && (
          <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 relative overflow-hidden">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="relative max-w-7xl mx-auto px-4">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-extrabold text-white mb-4">What Our Clients Say</h2>
                <p className="text-blue-100 max-w-2xl mx-auto">We take pride in delivering exceptional results for our clients.</p>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {testimonials.map((t, i) => (
                  <div
                    key={i}
                    className="bg-white/10 backdrop-blur-sm p-8 rounded-2xl border border-white/20 hover:bg-white/20 transition-all duration-300"
                  >
                    <div className="flex gap-1 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <svg key={j} xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <p className="text-white text-lg italic mb-6">"{t.quote}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white font-bold">
                        {t.author?.charAt(0)}
                      </div>
                      <div>
                        <div className="text-white font-semibold">{t.author}</div>
                        <div className="text-blue-200 text-sm">{t.company}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========== CTA SECTION ========== */}
        <section className="py-20 bg-white">
          <div className="max-w-4xl mx-auto text-center px-4">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              Ready to Build Your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Dream Project?
              </span>
            </h2>
            <p className="text-gray-600 mb-8 text-lg">
              Let's discuss your ideas and create something amazing together.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact"
                className="group relative px-8 py-4 overflow-hidden rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold shadow-xl shadow-blue-500/25 hover:shadow-2xl hover:shadow-blue-500/30 transition-all duration-300 hover:scale-105"
              >
                <span className="relative z-10">Get Free Consultation</span>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </Link>
              <a
                href="https://wa.me/917061571706"
                target="_blank"
                rel="noopener noreferrer"
                className="px-8 py-4 rounded-full border-2 border-green-500 text-green-600 font-semibold hover:bg-green-500 hover:text-white transition-all duration-300"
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