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
    fetch('/api/blog').then(r => r.json()).then(data => {
      const found = data.find(b => b._id === id);
      setBlog(found);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;
  if (!blog) return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Blog not found</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">{blog.title}</h1>
        <p className="text-gray-400 text-sm mb-6">{new Date(blog.createdAt).toLocaleDateString()} by {blog.author}</p>
        {blog.coverImage && <img src={blog.coverImage} alt={blog.title} className="w-full rounded-lg mb-6" />}
        <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: blog.content }}></div>
        <Link href="/blog" className="text-blue-400 hover:underline mt-8 inline-block">← Back to Blog</Link>
      </div>
    </div>
  );
}

export default function BlogDetail() {
  return <Suspense fallback={<div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>}><BlogContent /></Suspense>;
}