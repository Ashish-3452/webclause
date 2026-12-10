import Link from 'next/link';

import Logo from '../components/brand/Logo';
export const metadata = { title: 'Page Not Found' };

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="text-center">
        <Link href="/" className="inline-block mb-10" aria-label="WebClause home">
          <Logo variant="light" className="h-12 w-auto mx-auto" />
        </Link>
        <h1 className="text-9xl font-extrabold text-blue-500">404</h1>
        <div className="w-16 h-1 bg-blue-500 mx-auto my-6"></div>
        <h2 className="text-3xl font-bold text-white mb-4">Page Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link href="/" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
          Back to Homepage
        </Link>
      </div>
    </div>
  );
}