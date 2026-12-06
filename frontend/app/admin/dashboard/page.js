'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalClients: 0,
    totalLeads: 0,
    totalBlogs: 0,
    activeProjects: 0,
    newLeadsThisMonth: 0,
  });
  const [recentLeads, setRecentLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  // Auth check
  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Fetch stats
  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [projectsRes, clientsRes, leadsRes, blogsRes] = await Promise.all([
          fetch(`${API}/projects`, { headers }),
          fetch(`${API}/clients`, { headers }),
          fetch(`${API}/leads`, { headers }),
          fetch(`${API}/blog/admin`, { headers }),
        ]);

        const projects = await projectsRes.json();
        const clients = await clientsRes.json();
        const leads = await leadsRes.json();
        const blogs = await blogsRes.json();

        const projectsArray = Array.isArray(projects) ? projects : [];
        const clientsArray = Array.isArray(clients) ? clients : [];
        const leadsArray = Array.isArray(leads?.leads) ? leads.leads : Array.isArray(leads) ? leads : [];
        const blogsArray = Array.isArray(blogs) ? blogs : [];

        // Calculate stats
        const now = new Date();
        const thisMonth = now.getMonth();
        const thisYear = now.getFullYear();

        setStats({
          totalProjects: projectsArray.length,
          totalClients: clientsArray.length,
          totalLeads: leadsArray.length,
          totalBlogs: blogsArray.length,
          activeProjects: projectsArray.filter(p => p.status === 'in-progress').length,
          newLeadsThisMonth: leadsArray.filter(l => {
            const d = new Date(l.createdAt);
            return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
          }).length,
        });

        // Recent leads (last 5)
        setRecentLeads(leadsArray.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-3 border-gray-700 border-t-cyan-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Projects',
      value: stats.totalProjects,
      subtext: `${stats.activeProjects} active`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
      bgGradient: 'from-blue-500/20 to-blue-600/20',
      iconColor: 'text-blue-400',
      link: '/admin/projects',
    },
    {
      label: 'Total Clients',
      value: stats.totalClients,
      subtext: 'Registered users',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      bgGradient: 'from-green-500/20 to-emerald-600/20',
      iconColor: 'text-green-400',
      link: '/admin/clients',
    },
    {
      label: 'Total Leads',
      value: stats.totalLeads,
      subtext: `${stats.newLeadsThisMonth} new this month`,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      bgGradient: 'from-purple-500/20 to-purple-600/20',
      iconColor: 'text-purple-400',
      link: '/admin/leads',
    },
    {
      label: 'Blog Posts',
      value: stats.totalBlogs,
      subtext: 'Published & drafts',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      bgGradient: 'from-orange-500/20 to-orange-600/20',
      iconColor: 'text-orange-400',
      link: '/admin/blog',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-400 text-sm mt-1">Here's what's happening with your agency today.</p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Link
            key={i}
            href={card.link}
            className={`relative bg-gradient-to-br ${card.bgGradient} border border-gray-800 rounded-xl p-5 hover:scale-[1.02] transition-all duration-300 group cursor-pointer`}
          >
            {/* Icon */}
            <div className={`mb-4 ${card.iconColor}`}>
              {card.icon}
            </div>

            {/* Value */}
            <div className="text-3xl font-bold text-white mb-1">
              {card.value}
            </div>

            {/* Label */}
            <div className="text-sm font-medium text-white/80">
              {card.label}
            </div>

            {/* Subtext */}
            <div className="text-xs text-gray-400 mt-1">
              {card.subtext}
            </div>

            {/* Hover Arrow */}
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg className={`w-5 h-5 ${card.iconColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>

      {/* Bottom Grid: Recent Leads + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-gray-800/50 border border-gray-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Recent Leads</h2>
            <Link href="/admin/leads" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
              View All →
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-3xl mb-2">📭</div>
              <p className="text-gray-400 text-sm">No leads yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 text-xs font-bold flex-shrink-0">
                      {(lead.name || lead.email).charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate font-medium">
                        {lead.name || lead.email}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {lead.email} {lead.phone ? `• ${lead.phone}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${
                    lead.source === 'contact-form' ? 'bg-blue-500/20 text-blue-400' :
                    lead.source === 'exit-popup' ? 'bg-purple-500/20 text-purple-400' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {lead.source}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-800/50 border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/blog"
              className="flex flex-col items-center gap-2 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-900 transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors">New Blog Post</span>
            </Link>

            <Link
              href="/admin/projects"
              className="flex flex-col items-center gap-2 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-900 transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Add Project</span>
            </Link>

            <Link
              href="/admin/cms"
              className="flex flex-col items-center gap-2 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-900 transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                </svg>
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors">Edit CMS</span>
            </Link>

            <Link
              href="/"
              target="_blank"
              className="flex flex-col items-center gap-2 p-4 bg-gray-900/50 rounded-xl hover:bg-gray-900 transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <span className="text-xs text-gray-400 group-hover:text-white transition-colors">View Site</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}