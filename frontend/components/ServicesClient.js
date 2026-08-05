'use client';

import Header from './Header';
import Footer from './Footer';
import Link from 'next/link';

const services = [
  {
    title: 'Web Design',
    desc: 'Stunning UI/UX that captivates your audience and turns visitors into loyal customers.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'Web Development',
    desc: 'High-performance websites built with modern frameworks like React, Next.js & Node.js.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  {
    title: 'App Development',
    desc: 'Native and cross-platform mobile apps that deliver seamless user experiences.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'SEO Optimization',
    desc: 'Data-driven SEO strategies that boost your rankings and drive organic traffic.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 sm:h-8 sm:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
  },
];

export default function ServicesClient() {
  return (
    <>
      <Header />
      <main className="bg-white dark:bg-[#0B0C10] transition-colors duration-300">
        <section className="relative pt-6 pb-12 sm:pt-12 sm:pb-20 md:pt-16 md:pb-24 bg-gradient-to-b from-slate-50 to-white dark:from-[#0B0C10] dark:to-[#0B0C10] overflow-hidden">
          {/* Background Decorations */}
          <div className="absolute top-0 right-0 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-blue-500/5 dark:bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-purple-500/5 dark:bg-blue-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Heading */}
            <div className="text-center mb-8 sm:mb-10">
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white mb-2 sm:mb-3">
                Our{' '}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-cyan-400 dark:to-blue-500">
                  Services
                </span>
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-md sm:max-w-xl mx-auto">
                Comprehensive digital solutions to help your business thrive online.
              </p>
            </div>

            {/* Cards Grid - Responsive */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {services.map((s, i) => (
                <div
                  key={i}
                  className="group bg-white dark:bg-[#12141C] rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/50 transition-all duration-300 p-4 sm:p-6 flex flex-col active:scale-[0.98]"
                >
                  {/* Icon */}
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-cyan-500/10 dark:to-blue-500/10 flex items-center justify-center text-blue-600 dark:text-cyan-400 mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                    {s.icon}
                  </div>

                  {/* Title */}
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mb-1.5 sm:mb-2 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors duration-300">
                    {s.title}
                  </h3>

                  {/* Description */}
                  <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-3 sm:mb-4 flex-1">
                    {s.desc}
                  </p>

                  {/* Learn More Link */}
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 transition-colors mt-auto"
                  >
                    Learn More
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              ))}
            </div>

            {/* Bottom CTA */}
            <div className="text-center mt-8 sm:mt-12">
              <p className="text-gray-400 dark:text-gray-500 text-[11px] sm:text-xs mb-3 sm:mb-4">
                Need something custom? We'd love to discuss your project.
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-[11px] sm:text-xs font-semibold rounded-lg transition-all duration-300 shadow-sm active:scale-95"
              >
                Get Free Consultation
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}