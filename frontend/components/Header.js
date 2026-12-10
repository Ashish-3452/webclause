'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';

export default function Header() {
  const { user, logout } = useAuth();
  const { dark } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/services', label: 'Services' },
    { href: '/portfolio', label: 'Portfolio' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-lg shadow-lg shadow-gray-200/50 border-b border-gray-100 dark:bg-[#0B0C10]/95 dark:shadow-black/50 dark:border-gray-800'
          : 'bg-white dark:bg-[#0B0C10]'
      }`}
    >
      {/* Top Gradient Line */}
      <div className="h-[2px] bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7]"></div>

      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
        {/* Logo - FIX: Actual dimensions ke according */}
        <Link href="/" className="flex items-center">
          <Image
            src={dark ? "/logo-light.png" : "/logo.png"}
            alt="WebClause"
            width={dark ? 866 : 977}
            height={dark ? 288 : 255}
            priority
            className="h-8 md:h-10 w-auto"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative px-4 py-2 text-gray-600 hover:text-[#4b4ff0] dark:text-gray-300 dark:hover:text-white transition-colors duration-300 font-medium group"
            >
              {link.label}
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] bg-gradient-to-r from-[#1d7bff] to-[#7b2ff7] dark:from-[#38bdf8] dark:to-[#a78bfa] group-hover:w-full transition-all duration-300 rounded-full"></span>
            </Link>
          ))}
        </nav>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>

          {/* Desktop User/Login */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <Link href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} className="px-5 py-2.5 text-sm rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 transition-all duration-300">
                  {user.role === 'admin' ? 'Admin panel' : 'My dashboard'}
                </Link>
                <button
                  onClick={logout}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-red-600 bg-gray-100 hover:bg-red-50 dark:text-gray-300 dark:hover:text-red-400 dark:bg-gray-800 dark:hover:bg-red-900/20 rounded-full transition-all duration-300"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors">
                  Client login
                </Link>
                <Link href="/contact" className="px-5 py-2.5 text-sm rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 transition-all duration-300">
                  Free consultation
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0B0C10]">
          <div className="px-4 py-3 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-[#4b4ff0] dark:hover:text-white hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors font-medium"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
              {user ? (
                <>
                <Link href={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} onClick={() => setMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 mb-2 rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 transition-all duration-300">
                    {user.role === 'admin' ? 'Admin panel' : 'My dashboard'}
                  </Link>
                  <button
                  onClick={() => { logout(); setMobileMenuOpen(false); }}
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors font-medium"
                >
                  Logout
                </button>
                </>
              ) : (
                <div className="space-y-2">
                  <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 rounded-full bg-gradient-to-r from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-white font-semibold shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/35 transition-all duration-300">
                    Free consultation
                  </Link>
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="block w-full text-center px-4 py-2.5 rounded-full border border-gray-200 dark:border-white/15 text-gray-700 dark:text-gray-200 font-medium">
                    Client login
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}