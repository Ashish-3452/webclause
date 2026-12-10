'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import Logo from '../brand/Logo';
import { Spinner } from '../agreements/ui';

export const PORTAL_NAV = [
  { label: 'Overview', href: '/dashboard', exact: true },
  { label: 'Projects', href: '/dashboard/projects' },
  { label: 'Invoices', href: '/dashboard/invoices' },
  { label: 'Agreements', href: '/dashboard/agreements' },
  { label: 'Support', href: '/dashboard/support', badge: 'support' },
];

const isActive = (item, path) => (item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`));

/** Client Portal frame: brand top bar, section navigation and the login check for every /dashboard page. */
export default function PortalShell({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname() || '/dashboard';
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (user.role === 'admin') router.replace('/admin/dashboard');
  }, [loading, user, router]);

  // Unread support replies, refreshed on every page change and when a ticket is read
  useEffect(() => {
    if (!user || user.role !== 'client') return undefined;
    let alive = true;
    const refresh = () =>
      api
        .get('/tickets/mine')
        .then((r) => alive && setUnread((r.data?.tickets || []).filter((t) => t.unread).length))
        .catch(() => {});
    refresh();
    window.addEventListener('tickets:changed', refresh);
    return () => {
      alive = false;
      window.removeEventListener('tickets:changed', refresh);
    };
  }, [user, path]);

  const signOut = () => {
    logout();
    router.push('/login');
  };

  if (loading || !user || user.role !== 'client') {
    return (
      <div className="min-h-screen bg-[#07080d] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const initials = (user.name || user.email || '?')
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const navLink = (item) => {
    const on = isActive(item, path);
    const count = item.badge === 'support' ? unread : 0;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={on ? 'page' : undefined}
        className={`relative inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
          on ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
        }`}
      >
        {item.label}
        {count > 0 && (
          <span className="min-w-5 h-5 rounded-full bg-[#4b4ff0] px-1.5 text-[11px] font-bold leading-5 text-white text-center" aria-label={`${count} new`}>
            {count}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#07080d] text-gray-300">
      <div className="no-print pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(75,79,240,0.18),transparent_65%)]" />

      <header className="no-print sticky top-0 z-40 border-b border-white/[0.07] bg-[#07080d]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link href="/" aria-label="WebClause home">
                <Logo variant="light" className="h-8 w-auto" />
              </Link>
              <span className="hidden sm:inline rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Client portal</span>
            </div>
            <nav aria-label="Client portal" className="hidden md:flex items-center gap-1">
              {PORTAL_NAV.map((item) => navLink(item))}
            </nav>
            <div className="flex items-center gap-3">
              <span className="hidden lg:block text-right leading-tight">
                <span className="block text-sm font-medium text-white">{user.name}</span>
                <span className="block text-xs text-gray-500">{user.email}</span>
              </span>
              <span className="flex w-9 h-9 items-center justify-center rounded-full bg-gradient-to-br from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-xs font-bold text-white" aria-hidden="true">
                {initials}
              </span>
              <button onClick={signOut} className="rounded-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors">
                Log out
              </button>
            </div>
          </div>
          <nav aria-label="Client portal" className="md:hidden -mx-4 flex gap-1 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
            {PORTAL_NAV.map((item) => navLink(item))}
          </nav>
        </div>
      </header>

      <main className="relative w-full flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">{children}</main>

      <footer className="no-print border-t border-white/[0.07] py-6 text-center text-xs text-gray-500">
        Need help? <Link href="/dashboard/support" className="text-gray-300 hover:text-white">Raise a support request</Link> or WhatsApp us. ·{' '}
        <Link href="/privacy-policy" className="hover:text-gray-300">Privacy</Link> ·{' '}
        <Link href="/terms-and-conditions" className="hover:text-gray-300">Terms</Link>
      </footer>
    </div>
  );
}

/** Page heading used across the portal */
export function PortalHeading({ eyebrow, title, text, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-sm text-gray-500">{eyebrow}</div>}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{title}</h1>
        {text && <p className="mt-1.5 text-[15px] text-gray-400">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Friendly empty state */
export function EmptyState({ title, text, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center">
      <p className="font-semibold text-white">{title}</p>
      {text && <p className="mx-auto mt-1.5 max-w-md text-sm text-gray-400">{text}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
