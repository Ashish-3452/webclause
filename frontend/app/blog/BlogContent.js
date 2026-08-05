'use client';

import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Link from 'next/link';

export default function BlogContent() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/blog')
      .then(r => r.json())
      .then(data => {
        setBlogs(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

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
                  Blog
                </span>
              </h1>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-md sm:max-w-xl mx-auto">
                Insights, tips, and trends from the world of web development and digital marketing.
              </p>
            </div>

            {/* Blog Cards */}
            {loading ? (
              <div className="text-center py-16">
                <div className="w-8 h-8 border-3 border-blue-200 dark:border-gray-700 border-t-blue-600 dark:border-t-cyan-500 rounded-full animate-spin mx-auto"></div>
                <p className="text-gray-400 dark:text-gray-500 text-xs mt-3">Loading blog posts...</p>
              </div>
            ) : blogs.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-4xl mb-3">📝</div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No posts yet</h3>
                <p className="text-gray-500 dark:text-gray-400 text-xs">Check back soon for new articles!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {blogs.map(b => (
                  <article
                    key={b._id}
                    className="group bg-white dark:bg-[#12141C] rounded-xl sm:rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-cyan-500/5 hover:border-blue-300 dark:hover:border-cyan-500/50 transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {b.coverImage && (
                      <div className="relative w-full h-40 sm:h-48 overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img
                          src={b.coverImage}
                          alt={b.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5 flex flex-col flex-1">
                      <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 mb-2">
                        <time dateTime={b.createdAt}>
                          {new Date(b.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </time>
                        {b.tags?.length > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-blue-600 dark:text-cyan-400">{b.tags[0]}</span>
                          </>
                        )}
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
                        <Link href={`/blog/view?id=${b._id}`} className="hover:underline">
                          {b.title}
                        </Link>
                      </h2>
                      <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 sm:mb-4 flex-1">
                        {b.excerpt || b.content?.replace(/<[^>]*>/g, '').substring(0, 120)}
                      </p>
                      <Link
                        href={`/blog/view?id=${b._id}`}
                        className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 transition-colors mt-auto"
                      >
                        Read More
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 sm:h-3.5 sm:w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Bottom CTA */}
            <div className="text-center mt-8 sm:mt-12">
              <p className="text-gray-400 dark:text-gray-500 text-[11px] sm:text-xs mb-3 sm:mb-4">
                Want to contribute or suggest a topic?
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-[11px] sm:text-xs font-semibold rounded-lg transition-all duration-300 shadow-sm active:scale-95"
              >
                Get In Touch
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