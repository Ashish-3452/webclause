'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/brand/Logo';
import { Spinner } from '../../components/agreements/ui';

// Sidebar navigation, grouped by how the agency works: find work → sell → deliver → publish
const NAV = [
  {
    group: 'Overview',
    items: [
      {
        label: 'Dashboard',
        href: '/admin/dashboard',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /> </svg>
        ),
      },
      {
        label: 'Revenue',
        href: '/admin/revenue',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3v18h18M7 15l4-4 3 3 6-6" /> </svg>
        ),
      },
    ],
  },
  {
    group: 'Sales',
    items: [
      {
        label: 'Leads',
        href: '/admin/leads',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" /> </svg>
        ),
      },
      {
        label: 'Agreements',
        href: '/admin/agreements',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> </svg>
        ),
      },
      {
        label: 'Invoices',
        href: '/admin/invoices',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l2 2 4-4m-9 8h12a2 2 0 002-2V6l-4-4H6a2 2 0 00-2 2v14a2 2 0 002 2zM9 7h3" /> </svg>
        ),
      },
      {
        label: 'Clients',
        href: '/admin/clients',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /> </svg>
        ),
      },
    ],
  },
  {
    group: 'Delivery',
    items: [
      {
        label: 'Projects',
        href: '/admin/projects',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /> </svg>
        ),
      },
      {
        label: 'Support',
        href: '/admin/support',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /> </svg>
        ),
      },
    ],
  },
  {
    group: 'Website',
    items: [
      {
        label: 'Blog',
        href: '/admin/blog',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" /> </svg>
        ),
      },
      {
        label: 'Website content',
        href: '/admin/cms',
        icon: (
          <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /> </svg>
        ),
      },
    ],
  },
];
const ALL_ITEMS = NAV.flatMap((g) => g.items);

const isActive = (href, path) => path === href || path.startsWith(`${href}/`);

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname() || '/admin';
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [badges, setBadges] = useState({});
  const isAdmin = user?.role === 'admin';

  // Never redirect during render: do it after the auth state is known
  useEffect(() => {
    if (!loading && !isAdmin) router.replace('/login');
  }, [loading, isAdmin, router]);

  // Badges: unread support tickets and lead follow-ups due, refreshed on every page change
  useEffect(() => {
    if (!isAdmin) return undefined;
    let alive = true;
    const refresh = () => {
      api.get('/tickets/summary').then((r) => alive && setBadges((b) => ({ ...b, '/admin/support': r.data.unread }))).catch(() => {});
    };
    refresh();
    api.get('/leads', { params: { due: 1 } }).then((r) => alive && setBadges((b) => ({ ...b, '/admin/leads': r.data?.stats?.followUpsDue || 0 }))).catch(() => {});
    // Pages fire this after they mark a ticket as read
    window.addEventListener('tickets:changed', refresh);
    return () => {
      alive = false;
      window.removeEventListener('tickets:changed', refresh);
    };
  }, [isAdmin, pathname]);

  if (loading || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#07080d] flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const current = ALL_ITEMS.find((i) => isActive(i.href, pathname));
  const signOut = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#07080d] text-gray-300 flex">
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside
        className={`no-print fixed top-0 left-0 z-50 flex h-full w-64 flex-col border-r border-white/[0.07] bg-[#0a0b12] transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5" aria-label="WebClause admin home">
            <Logo variant="light" className="h-8 w-auto" />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-1 text-gray-400 hover:bg-white/5 lg:hidden" aria-label="Close menu">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4" aria-label="Admin">
          {NAV.map((group) => (
            <div key={group.group}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-600">{group.group}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const on = isActive(item.href, pathname);
                  const count = badges[item.href] || 0;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={on ? 'page' : undefined}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                        on ? 'bg-white/[0.07] font-medium text-white' : 'text-gray-400 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      {on && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-full bg-gradient-to-b from-[#1d7bff] to-[#7b2ff7]" aria-hidden="true" />}
                      <span className={on ? 'text-[#a5a6ff]' : 'text-gray-500 group-hover:text-gray-300'}>{item.icon}</span>
                      {item.label}
                      {count > 0 && (
                        <span className="ml-auto min-w-5 rounded-full bg-[#4b4ff0] px-1.5 text-center text-[11px] font-bold leading-5 text-white" aria-label={`${count} need attention`}>
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-white/[0.07] p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1d7bff] via-[#4b4ff0] to-[#7b2ff7] text-xs font-bold text-white">
              {(user.name || 'A').charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-white">{user.name || 'Admin'}</span>
              <span className="block truncate text-xs text-gray-500">{user.email}</span>
            </span>
            <button onClick={signOut} className="rounded-lg p-2 text-gray-500 hover:bg-red-500/10 hover:text-red-300" title="Log out" aria-label="Log out">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] bg-[#07080d]/80 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-gray-400 hover:bg-white/5 lg:hidden" aria-label="Open menu">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <p className="text-sm text-gray-500">
              Admin <span className="mx-1.5 text-gray-700">/</span>
              <span className="font-medium text-gray-200">{current?.label || 'Dashboard'}</span>
            </p>
          </div>
          <Link href="/" target="_blank" className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-gray-400 transition-colors hover:border-white/25 hover:text-white">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            <span className="hidden sm:inline">View site</span>
          </Link>
        </header>

        <main className="relative flex-1 p-4 text-white sm:p-6 lg:p-8">
          <div className="no-print pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(75,79,240,0.12),transparent_70%)]" />
          <div className="relative mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
