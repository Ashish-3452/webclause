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
    setLoading(true);

    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          details: `Service: ${formData.service} | Budget: ${formData.budget} | ${formData.details}`,
          source: 'contact-form',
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
      <section className="relative pt-6 pb-16 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
        {/* बैकग्राउंड डेकोरेशन */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative max-w-3xl mx-auto px-4">
          {/* हेडिंग */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              Get In{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Touch
              </span>
            </h1>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Have a project in mind? Fill out the form below and we'll get back to you within 24 hours.
            </p>
          </div>

          {sent ? (
            /* ========== सक्सेस स्टेट ========== */
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Thank You! 🎉</h2>
              <p className="text-gray-500 text-sm mb-6">We've received your inquiry and will get back to you soon.</p>
              <button
                onClick={() => setSent(false)}
                className="px-5 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            /* ========== फॉर्म ========== */
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* नाम + ईमेल */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:border-blue-500 focus:bg-white transition-all duration-300 outline-none text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="john@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:border-blue-500 focus:bg-white transition-all duration-300 outline-none text-sm text-gray-900"
                    />
                  </div>
                </div>

                {/* फ़ोन + सर्विस */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="+91 9876543210"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:border-purple-500 focus:bg-white transition-all duration-300 outline-none text-sm text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1.5">Service Interested In</label>
                    <select
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:border-purple-500 focus:bg-white transition-all duration-300 outline-none text-sm text-gray-900"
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

                {/* बजट */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Budget Range</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {['Under ₹5K', '₹5K-₹15K', '₹15K-₹30K', '₹30K+'].map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setFormData({ ...formData, budget: range })}
                        className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-300 ${
                          formData.budget === range
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                {/* प्रोजेक्ट डिटेल्स */}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">Project Details *</label>
                  <textarea
                    name="details"
                    placeholder="Tell us about your project, goals, timeline..."
                    rows="4"
                    value={formData.details}
                    onChange={handleChange}
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:border-blue-500 focus:bg-white transition-all duration-300 outline-none text-sm text-gray-900 resize-none"
                  ></textarea>
                </div>

                {/* सबमिट बटन */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 shadow-sm"
                >
                  {loading ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            </div>
          )}

          {/* ऑल्टरनेटिव कॉन्टैक्ट */}
          <div className="text-center mt-8">
            <p className="text-gray-400 text-xs mb-3">
              Prefer to talk directly?
            </p>
            <div className="flex items-center justify-center gap-4 text-sm">
              <a href="mailto:info@webclause.com" className="text-gray-600 hover:text-blue-600 transition-colors">
                info@webclause.com
              </a>
              <span className="text-gray-300">|</span>
              <a href="tel:+917061571706" className="text-gray-600 hover:text-blue-600 transition-colors">
                +91 70615 71706
              </a>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}