'use client';

import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import Image from 'next/image';


export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-900/90 text-gray-900 dark:text-white shadow-lg backdrop-blur-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2">
  
  <Image
    src="/logo.png"
    alt="WebClause Logo"
    width={977}      // अपने लोगो की असली चौड़ाई के अनुसार
    height={255}      // अपने लोगो की असली ऊँचाई के अनुसार
    priority         // सबसे पहले लोड होने के लिए
    className="h-auto w-auto"
  />
  
</Link>
        <nav className="hidden md:flex gap-6">
          <Link href="/services" className="hover:text-blue-600 dark:hover:text-blue-400">Services</Link>
          <Link href="/portfolio" className="hover:text-blue-600 dark:hover:text-blue-400">Portfolio</Link>
          <Link href="/pricing" className="hover:text-blue-600 dark:hover:text-blue-400">Pricing</Link>
          <Link href="/blog" className="hover:text-blue-600 dark:hover:text-blue-400">Blogs</Link>
          <Link href="/contact" className="hover:text-blue-600 dark:hover:text-blue-400">Contact</Link>
          
        </nav>
        <div className="flex items-center gap-4">
          <ThemeToggle />   {/* 👈 नया टॉगल बटन */}
          {user ? (
            <>
              <span className="text-sm dark:text-gray-300">Hi, {user.name}</span>
              {user.avatar && <img src={user.avatar} className="w-8 h-8 rounded-full" alt="" />}
              <button onClick={logout} className="bg-red-600 dark:bg-red-500 hover:bg-red-700 dark:hover:bg-red-600 px-3 py-1 rounded text-sm text-white">
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}