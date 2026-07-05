'use client';

import { useState } from 'react';
import Header from './Header';
import Footer from './Footer';

export default function ContactClient() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <Header />
      <section className="py-16 max-w-2xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-8">Get In Touch</h1>
        {sent ? (
          <div className="text-center text-green-400 text-xl">Thank you! We'll get back soon.</div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" placeholder="Name" className="w-full p-3 rounded bg-gray-800 border border-gray-700" required />
            <input type="email" placeholder="Email" className="w-full p-3 rounded bg-gray-800 border border-gray-700" required />
            <textarea placeholder="Project Details" rows="5" className="w-full p-3 rounded bg-gray-800 border border-gray-700" required></textarea>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded text-lg">Send Inquiry</button>
          </form>
        )}
      </section>
      <Footer />
    </>
  );
}