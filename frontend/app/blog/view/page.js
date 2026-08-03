'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '../../../components/Header';
import Footer from '../../../components/Footer';
import Link from 'next/link';
import { Suspense } from 'react';

function BlogContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch('/api/blog')
      .then(r => r.json())
      .then(data => {
        const found = data.find(b => b._id === id);
        setBlog(found);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0B0C10] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-blue-200 dark:border-gray-700 border-t-blue-600 dark:border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0B0C10] flex flex-col items-center justify-center">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Blog Not Found</h1>
        <Link href="/blog" className="text-blue-600 dark:text-cyan-400 text-sm hover:text-blue-700 dark:hover:text-cyan-300">← Back to Blog</Link>
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="bg-white dark:bg-[#0B0C10] transition-colors duration-300">
        <article className="relative pt-6 pb-16">
          <div className="max-w-3xl mx-auto px-4">
            {/* Back Link */}
            <Link href="/blog" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-cyan-400 transition-colors mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Blog
            </Link>

            {/* Header */}
            <header className="mb-8">
              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">{blog.title}</h1>
              <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                <span>{new Date(blog.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                <span>•</span>
                <span>{blog.author || 'WebClause Team'}</span>
                {blog.tags?.length > 0 && (
                  <>
                    <span>•</span>
                    <div className="flex gap-1.5">
                      {blog.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs">{tag}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </header>

            {/* Cover Image */}
            {blog.coverImage && (
              <img
                src={blog.coverImage}
                alt={blog.title}
                className="w-full rounded-2xl mb-8 object-cover max-h-96"
              />
            )}

            {/* Content */}
            <div
              className="prose prose-sm prose-blue dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            ></div>

            {/* Share / CTA */}
            <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-800 text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Enjoyed this article? Let's build something amazing together!</p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-gradient-to-r dark:from-cyan-500 dark:to-blue-500 dark:text-black dark:hover:shadow-lg dark:hover:shadow-cyan-500/25 text-white text-xs font-semibold rounded-lg transition-all duration-300 shadow-sm"
              >
                Start Your Project
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}

export default function BlogDetail() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-[#0B0C10] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-blue-200 dark:border-gray-700 border-t-blue-600 dark:border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    }>
      <BlogContent />
    </Suspense>
  );
}