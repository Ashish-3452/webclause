import { Suspense } from 'react';
import BlogContent from './BlogContent';

// ✅ Dynamic Metadata for SEO
export const metadata = {
  title: 'Blog - Web Development Tips & Insights',
  description: 'Read the latest articles on web development, SEO, design trends, and digital marketing strategies by WebClause.',
  openGraph: {
    title: 'WebClause Blog - Web Development Tips & Insights',
    description: 'Expert articles on web development, SEO, and digital marketing.',
    url: 'https://webclause.com/blog',
    siteName: 'WebClause',
    type: 'website',
  },
};

export default function BlogPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-[#0B0C10] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-gray-700 border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    }>
      <BlogContent />
    </Suspense>
  );
}