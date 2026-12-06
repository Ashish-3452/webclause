'use client';

import { useState } from 'react';
import Header from './Header';
import Footer from './Footer';
import Link from 'next/link';

export default function ContactClient() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    budget: '',
    details: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const honeypot = new FormData(e.currentTarget).get('company_website') || '';
    setLoading(true);

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          budget: formData.budget,
          details: formData.details,
          source: 'contact-form',
          pageUrl: window.location.pathname,
          company_website: honeypot,
        }),
      });
    } catch (err) {
      console.error('Failed to save lead:', err);
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <>
      <Header />
      <main className="bg-white dark:bg-[#0B0C10] transition-colors duration-300">
        <section className="relative pt-6 pb-16 md:pt-12 md:pb-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#0B0C10] dark:to-[#0B0C10] overflow-hidden">
          {/* Background Decorations */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 dark:bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 dark:bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative max-w-3xl mx-auto px-4">
            {/* Heading */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-3">
                Get In{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                  Touch
                </span>
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm max-w-xl mx-auto">
                Have a project in mind? Fill out the form below and we'll get back to you within 24 hours.
              </p>
            </div>

            {sent ? (
              /* Success State */
              <div className="bg-white dark:bg-[#12141C] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-500/20 dark:to-emerald-500/20 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Thank You! 🎉</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">We've received your inquiry and will get back to you soon.</p>
                <button
                  onClick={() => setSent(false)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-xs font-semibold rounded-lg transition-all duration-300"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              /* Form */
              <div className="bg-white dark:bg-[#12141C] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-6 md:p-8">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name + Email */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        name="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 dark:focus:border-cyan-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 dark:focus:border-cyan-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      />
                    </div>
                  </div>

                  {/* Phone + Service */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="+91 9876543210"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-purple-500 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Service Interested In</label>
                      <select
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-purple-500 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white"
                      >
                        <option value="">Select a service</option>
                        <option value="Web Design">Web Design</option>
                        <option value="Web Development">Web Development</option>
                        <option value="App Development">App Development</option>
                        <option value="SEO">SEO Optimization</option>
                        <option value="E-Commerce">E-Commerce</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Budget */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Budget Range</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {['Under ₹5K', '₹5K-₹15K', '₹15K-₹30K', '₹30K+'].map((range) => (
                        <button
                          key={range}
                          type="button"
                          onClick={() => setFormData({ ...formData, budget: range })}
                          className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-300 ${
                            formData.budget === range
                              ? 'border-blue-500 dark:border-cyan-500 bg-blue-50 dark:bg-cyan-500/10 text-blue-700 dark:text-cyan-400'
                              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Project Details */}
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5">Project Details *</label>
                    <textarea
                      name="details"
                      placeholder="Tell us about your project, goals, timeline..."
                      rows="4"
                      value={formData.details}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-lg focus:border-blue-500 dark:focus:border-cyan-500 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-none"
                    ></textarea>
                  </div>

                  {/* Honeypot: hidden from people, bots fill it in */}
                  <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-sm font-semibold rounded-lg transition-all duration-300 disabled:opacity-60 shadow-sm"
                  >
                    {loading ? 'Sending...' : 'Send Inquiry'}
                  </button>
                  <p className="text-[11px] text-center text-gray-500 dark:text-gray-500">
                    We use your details only to reply to your enquiry. See our{' '}
                    <Link href="/privacy-policy" className="underline hover:text-blue-600 dark:hover:text-cyan-400">Privacy Policy</Link>.
                  </p>
                </form>
              </div>
            )}

            {/* Alternative Contact */}
            <div className="text-center mt-8">
              <p className="text-gray-400 dark:text-gray-500 text-xs mb-3">
                Prefer to talk directly?
              </p>
              <div className="flex items-center justify-center gap-4 text-sm">
                <a href="mailto:info@webclause.com" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">
                  info@webclause.com
                </a>
                <span className="text-gray-300 dark:text-gray-700">|</span>
                <a href="tel:+917061571706" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors">
                  +91 70615 71706
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}