'use client';

import { useState, useEffect } from 'react';

export default function ExitPopup() {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // पहले चेक करें कि क्या यूज़र ने पहले ही सबमिट कर दिया है
    const alreadySubmitted = localStorage.getItem('exitPopupSubmitted');
    if (alreadySubmitted === 'true') return;

    const handleMouseLeave = (e) => {
      if (e.clientY <= 0) setShow(true);
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // API कॉल करके डेटा बैकएंड में सेव करें
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, phone, source: 'exit-popup' }),
      });
    } catch (err) {
      console.error('Failed to save lead:', err);
      // अगर API कॉल फेल भी हो, तब भी यूज़र को सक्सेस दिखाएँ
    }

    // localStorage में सेव करें कि फ़ॉर्म सबमिट हो गया
    localStorage.setItem('exitPopupSubmitted', 'true');
    setSubmitted(true);
    setLoading(false);

    // 2 सेकंड बाद पॉपअप बंद करें
    setTimeout(() => setShow(false), 2000);
  };

  const close = () => setShow(false);

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg max-w-sm text-center text-white shadow-2xl">
        {submitted ? (
          <>
            <div className="text-green-400 text-5xl mb-4">✓</div>
            <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
            <p className="text-gray-300">We'll get back to you soon.</p>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold mb-2">Wait! Get a Free Consultation</h2>
            <p className="mb-4 text-gray-300">Enter your details and we'll get back to you with a special offer.</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              <input
                type="tel"
                placeholder="Your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full p-3 rounded bg-gray-700 border border-gray-600 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded w-full font-semibold transition disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Send'}
              </button>
            </form>
            <button onClick={close} className="text-gray-400 mt-3 text-sm hover:text-gray-200">
              No thanks, I'm not interested
            </button>
          </>
        )}
      </div>
    </div>
  );
}