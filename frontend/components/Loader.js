'use client';

import { useState, useEffect } from 'react';

export default function Loader() {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const [bubbles, setBubbles] = useState([]);
  const [progress, setProgress] = useState(0);

  // बबल्स जनरेट करें
  useEffect(() => {
    const newBubbles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      size: Math.random() * 30 + 10,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: Math.random() * 3 + 2,
      opacity: Math.random() * 0.5 + 0.2,
    }));
    setBubbles(newBubbles);
  }, []);

  // प्रोग्रेस और फेड आउट
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 20);

    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setLoading(false), 800);
    }, 2500);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-950 via-blue-950 to-gray-950 transition-opacity duration-800 ${
        fadeOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* फ्लोटिंग बबल्स */}
      {bubbles.map((bubble) => (
        <div
          key={bubble.id}
          className="absolute rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-sm"
          style={{
            width: `${bubble.size}px`,
            height: `${bubble.size}px`,
            left: `${bubble.left}%`,
            bottom: '-50px',
            opacity: bubble.opacity,
            animation: `float ${bubble.duration}s ease-in ${bubble.delay}s infinite`,
          }}
        />
      ))}

      <div className="relative flex flex-col items-center gap-8 z-10">
        {/* सेंटर सर्कल — डिजिटल ग्लोब इफेक्ट */}
        <div className="relative">
          {/* बाहरी रिंग — घूमती हुई */}
          <div className="w-32 h-32 rounded-full border-2 border-blue-400/30 animate-spin" style={{ animationDuration: '3s' }}>
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-blue-400 shadow-lg shadow-blue-400/50"></div>
            <div className="absolute -bottom-1 -left-1 w-3 h-3 rounded-full bg-purple-400 shadow-lg shadow-purple-400/50"></div>
          </div>

          {/* मध्य रिंग — उल्टी दिशा में घूमती हुई */}
          <div className="absolute inset-4 w-24 h-24 rounded-full border-2 border-purple-400/30 animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-pink-400 shadow-lg shadow-pink-400/50"></div>
          </div>

          {/* इनर रिंग — धीमी घूमती हुई */}
          <div className="absolute inset-8 w-16 h-16 rounded-full border-2 border-blue-400/20 animate-spin" style={{ animationDuration: '4s' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-blue-300 shadow-lg shadow-blue-300/50"></div>
          </div>

          {/* सेंटर डॉट */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-xl shadow-blue-500/30 animate-pulse"></div>
          </div>
        </div>

        {/* ब्रांड नेम */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400">
            WebClause
          </h1>
          <p className="text-blue-200/70 text-sm mt-2 tracking-wider uppercase animate-pulse">
            Building Digital Future
          </p>
        </div>

        {/* प्रोग्रेस बार */}
        <div className="relative w-64">
          <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          {/* प्रोग्रेस टेक्स्ट */}
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-500 font-mono">
            {progress}%
          </div>
        </div>
      </div>

      {/* कस्टम एनिमेशन */}
      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(-110vh) scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}