"use client";
import { useState, useEffect } from 'react';

export default function ExitPopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0) setShow(true);
    };
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  const close = () => setShow(false);

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-8 rounded-lg max-w-sm text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Wait! Get a Free Consultation</h2>
        <p className="text-gray-300 mb-6">Enter your email and we'll get back to you with a special offer.</p>
        <input type="email" placeholder="Your email" className="w-full p-3 mb-4 rounded bg-gray-700 text-white" />
        <button onClick={close} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded w-full">Send</button>
        <button onClick={close} className="text-gray-400 mt-2 text-sm">No thanks</button>
      </div>
    </div>
  );
}