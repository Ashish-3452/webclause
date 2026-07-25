'use client';

import { useState, useEffect } from 'react';
import Header from './Header';
import Footer from './Footer';
import Image from 'next/image';

export default function PortfolioClient() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await fetch('/api/cms/portfolio');
        if (res.ok) {
          const data = await res.json();
          setProjects(data.data?.projects || []);
        }
      } catch (err) {
        console.error('Failed to load portfolio:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  return (
    <>
      <Header />
      <section className="py-16 max-w-7xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-12">Our Portfolio</h1>
        {loading ? (
          <div className="text-center text-gray-400">Loading...</div>
        ) : projects.length === 0 ? (
          <div className="text-center text-gray-400">No projects yet.</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((p, i) => (
  <div key={i} className="bg-gray-800 dark:bg-gray-900 p-4 rounded-lg text-center">
    <div className="relative w-full h-48 mb-4">
      <Image
        src={p.image}
        alt={p.title}
        fill
        className="object-cover rounded"
      />
    </div>
    <h3 className="text-xl font-semibold mb-2">{p.title}</h3>
    <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
      View Project
    </a>
  </div>
))}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}