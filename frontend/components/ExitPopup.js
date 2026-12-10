'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

// Pages where a "free consultation" popup makes no sense
const HIDDEN_ON = ['/admin', '/dashboard', '/login', '/register', '/forgot-password', '/reset-password'];

export default function ExitPopup() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const pathname = usePathname() || '';
  // Only for visitors who are not signed in, and only on public marketing pages
  const eligible = !authLoading && !user && !HIDDEN_ON.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (!eligible) return;
    const alreadySubmitted = localStorage.getItem('exitPopupSubmitted');
    if (alreadySubmitted === 'true') return;

    const handleMouseLeave = (e) => {
      if (e.clientY <= 0) {
        setShow(true);
        setTimeout(() => setAnimateIn(true), 100);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [eligible]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = new FormData(e.currentTarget).get('company_website') || '';
    setLoading(true);

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email, 
          phone, 
          name: '',
          details: 'Left the website: asked for a free consultation (exit popup)',
          source: 'exit-popup',
          pageUrl: window.location.pathname,
          company_website: honeypot 
        }),
      });
    } catch (err) {
      console.error('Failed to save lead:', err);
    }

    localStorage.setItem('exitPopupSubmitted', 'true');
    setSubmitted(true);
    setLoading(false);
    setTimeout(() => setShow(false), 2500);
  };

  const close = () => {
    setAnimateIn(false);
    setTimeout(() => setShow(false), 300);
  };

  if (!show || !eligible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Background */}
      <div
        className={`absolute inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          animateIn ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={close}
      ></div>

      {/* Popup Card */}
      <div
        className={`relative w-full max-w-sm bg-white dark:bg-[#12141C] rounded-2xl shadow-2xl dark:shadow-cyan-500/10 overflow-hidden transition-all duration-400 ${
          animateIn ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-4'
        }`}
      >
        {/* Top Gradient Bar */}
        <div className="h-1.5 bg-gradient-to-r from-blue-500 to-purple-500 dark:from-cyan-500 dark:to-blue-500"></div>

        {/* Close Button */}
        <button
          onClick={close}
          className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-all z-10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {submitted ? (
          /* Success State */
          <div className="p-6 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-500/20 dark:to-emerald-500/20 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Thank You! 🎉</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">We'll get back to you soon with a special offer.</p>
          </div>
        ) : (
          /* Form State */
          <div className="p-6">
            <div className="text-center mb-5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Don't Miss Out!</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Get a <span className="font-semibold text-blue-600 dark:text-cyan-400">FREE consultation</span> & special launch discount.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Honeypot: hidden from people, bots fill it in */}
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 dark:focus:border-cyan-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              />
              <input
                type="tel"
                placeholder="Your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-purple-500 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm font-semibold rounded-lg transition-all duration-300 disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Get Free Consultation 🚀'}
              </button>
            </form>

            <p className="text-center mt-3 text-[10px] text-gray-400 dark:text-gray-500">
              We respect your privacy. No spam, ever.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}