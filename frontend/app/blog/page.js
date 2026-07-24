'use client';

import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Link from 'next/link';

export default function BlogPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/blog').then(r => r.json()).then(data => {
      setBlogs(Array.isArray(data) ? data : []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <>
      <Header />
      <section className="py-16 max-w-5xl mx-auto px-4 text-white">
        <h1 className="text-4xl font-bold text-center mb-12">Our Blog</h1>
        {loading ? <p className="text-center text-gray-400">Loading...</p> : blogs.length === 0 ? <p className="text-center text-gray-400">No posts yet.</p> : (
          <div className="grid md:grid-cols-2 gap-8">
            {blogs.map(b => (
              <div key={b._id} className="bg-gray-800 p-6 rounded-lg">
                <h2 className="text-xl font-semibold mb-2">{b.title}</h2>
                <p className="text-gray-400 text-sm mb-4">{b.excerpt || b.content?.substring(0, 150)}</p>
                <Link href={`/blog/view?id=${b._id}`} className="text-blue-400 hover:underline">Read More</Link>
              </div>
            ))}
          </div>
        )}
      </section>
      <Footer />
    </>
  );
}