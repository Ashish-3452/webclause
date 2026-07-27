'use client';

import { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import Image from 'next/image';
import Link from 'next/link';

export default function PortfolioClient() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await fetch('/api/cms/portfolio');
        if (res.ok) {
          const data = await res.json();
          const projectList = data.data?.projects || [];
          setProjects(projectList);
          const cats = ['All', ...new Set(projectList.map(p => p.category || 'Other'))];
          setCategories(cats);
        }
      } catch (err) {
        console.error('Failed to load portfolio:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  const filtered = activeCategory === 'All'
    ? projects
    : projects.filter(p => (p.category || 'Other') === activeCategory);

  return (
    <>
      <Header />
      <section className="relative pt-6 pb-16 bg-gradient-to-b from-slate-50 to-white overflow-hidden">
        {/* बैकग्राउंड डेकोरेशन */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>

        <div className="relative max-w-7xl mx-auto px-4">
          {/* हेडिंग */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-3">
              Our{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                Portfolio
              </span>
            </h1>
            <p className="text-gray-500 text-sm max-w-xl mx-auto">
              Showcasing our best work — websites, apps, and digital solutions we've built for our amazing clients.
            </p>
          </div>

          {/* कैटेगरी फ़िल्टर */}
          {categories.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
                    activeCategory === cat
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {/* कार्ड्स ग्रिड */}
          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
              <p className="text-gray-400 text-xs mt-3">Loading portfolio...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-3">📂</div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">No projects found</h3>
              <p className="text-gray-500 text-xs">No projects in this category yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p, i) => (
                <div
                  key={i}
                  className="group bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all duration-300 overflow-hidden"
                >
                  {/* इमेज कंटेनर */}
                  <div className="relative w-full h-48 overflow-hidden bg-gray-100">
                    <Image
                      src={p.image || '/images/placeholder-project.jpg'}
                      alt={p.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* कैटेगरी बैज */}
                    {p.category && (
                      <div className="absolute top-3 left-3 px-2.5 py-0.5 bg-white/90 backdrop-blur-sm text-gray-700 rounded-full text-[10px] font-medium shadow-sm">
                        {p.category}
                      </div>
                    )}
                  </div>

                  {/* कार्ड कंटेंट */}
                  <div className="p-4">
                    <h3 className="text-base font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                      {p.title}
                    </h3>
                    {p.description && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{p.description}</p>
                    )}
                    <a
                      href={p.link || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      View Project
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* बॉटम CTA */}
          <div className="text-center mt-12">
            <p className="text-gray-400 text-xs mb-4">
              Want to see your project here?
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              Start Your Project
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}