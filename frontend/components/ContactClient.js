'use client';

import { useState } from 'react';
import Header from './Header';
import Footer from './Footer';

export default function ContactClient() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    details: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // API कॉल करके डेटा बैकएंड में सेव करें
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          details: formData.details,
          source: 'contact-form',
        }),
      });
    } catch (err) {
      console.error('Failed to save lead:', err);
      // अगर API कॉल फेल भी हो, तब भी यूज़र को सक्सेस दिखाएँ
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <>
      <Header />
      <section className="py-16 max-w-2xl mx-auto px-4 text-white dark:text-gray-200">
        <h1 className="text-4xl font-bold text-center mb-8">Get In Touch</h1>
        {sent ? (
          <div className="text-center">
            <div className="text-green-400 text-6xl mb-4">✓</div>
            <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
            <p className="text-gray-400 dark:text-gray-300 text-lg">We'll get back to you soon.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
            />
            <input
              type="email"
              name="email"
              placeholder="Your Email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
            />
            <input
              type="tel"
              name="phone"
              placeholder="Your Phone Number"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
            />
            <textarea
              name="details"
              placeholder="Project Details"
              rows="5"
              value={formData.details}
              onChange={handleChange}
              required
              className="w-full p-3 rounded bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500"
            ></textarea>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white dark:text-gray-200 px-8 py-3 rounded text-lg w-full font-semibold transition disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Inquiry'}
            </button>
          </form>
        )}
      </section>
      <Footer />
    </>
  );
}