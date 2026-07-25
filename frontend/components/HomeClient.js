'use client';

import { useState, useEffect } from 'react';
import Header from '../components/Header';
import FloatingButtons from '../components/FloatingButtons';
import ExitPopup from '../components/ExitPopup';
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
      {/* Google Analytics */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-HW3V7DBMRQ"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-HW3V7DBMRQ');
        `}
      </Script>

      {/* Meta Pixel */}
      <Script id="meta-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '1555747509325473');
          fbq('track', 'PageView');
        `}
      </Script>

      <Loader />
      <Header />
      <ExitPopup />
      <FloatingButtons />
      <main>
        {/* Hero */}
        <section className="bg-gray-900 text-white py-24 text-center">
          <h1 className="text-5xl font-bold mb-4">{h.heading}</h1>
          <p className="text-xl text-gray-300 mb-8">{h.subheading}</p>
          <Link href={h.buttonLink} className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-full text-lg font-semibold">
            {h.buttonText}
          </Link>
        </section>

        {/* Stats */}
        {stats.length > 0 && (
          <section className="py-16 bg-gray-800">
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
              {stats.map((stat, i) => (
                <div key={i}>
                  <div className="text-4xl font-bold text-blue-400">{stat.value}</div>
                  <div className="mt-2">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Services */}
        {services.length > 0 && (
          <section className="py-16 max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-white text-center mb-12">Our Services</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {services.map((s, i) => (
                <div key={i} className="bg-gray-800 p-6 rounded-lg text-center text-white">
                  <h3 className="text-xl font-semibold mb-2">{s.title}</h3>
                  <p className="text-gray-400">{s.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials */}
        {testimonials.length > 0 && (
          <section className="py-16 bg-gray-800 text-center text-white">
            <h2 className="text-3xl font-bold mb-8">What Our Clients Say</h2>
            <div className="max-w-3xl mx-auto space-y-6">
              {testimonials.map((t, i) => (
                <div key={i}>
                  <p className="italic text-gray-300 text-lg">"{t.quote}"</p>
                  <p className="mt-2 font-semibold">– {t.author}, {t.company}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}