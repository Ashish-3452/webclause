'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Link from 'next/link';
import StatusBadge from '../../components/agreements/StatusBadge';
import { formatINR, formatDate, AWAITING_CLIENT } from '../../lib/agreements';
import InvoiceStatusBadge from '../../components/invoices/InvoiceStatusBadge';
import { OPEN_STATUSES, amountDue, dueLabel } from '../../lib/invoices';

const API = process.env.NEXT_PUBLIC_API_URL || '/api';

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [fetching, setFetching] = useState(true);

  // Not logged in → login. Admins have their own dashboard (otherwise this page spins forever).
  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
    else if (!authLoading && user?.role === 'admin') router.push('/admin/dashboard');
  }, [user, authLoading, router]);

  // क्लाइंट का डेटा लोड करें
  useEffect(() => {
    if (!user || user.role !== 'client') return;

    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [projRes, agreeRes, invRes, tickRes] = await Promise.all([
          fetch(`${API}/client/projects`, { headers }),
          fetch(`${API}/client/agreements`, { headers }),
          fetch(`${API}/client/invoices`, { headers }),
          fetch(`${API}/tickets/mine`, { headers }),
        ]);

        const projData = await projRes.json();
        const agreeData = await agreeRes.json();
        const invData = await invRes.json().catch(() => ({}));

        setProjects(Array.isArray(projData) ? projData : []);
        setAgreements(Array.isArray(agreeData) ? agreeData : []);
        setInvoices(Array.isArray(invData?.invoices) ? invData.invoices : []);
        const tickData = await tickRes.json().catch(() => ({}));
        setTickets(Array.isArray(tickData?.tickets) ? tickData.tickets : []);
      } catch (err) {
        console.error('Error fetching client data:', err);
      } finally {
        setFetching(false);
      }
    };

    fetchData();
  }, [user]);

  // लोडिंग स्टेट
  if (authLoading || fetching) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-900 text-white p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-4">Welcome, {user.name}!</h1>
          <button onClick={logout} className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded mb-8">
            Logout
          </button>

          {/* ========== SUPPORT ========== */}
          {(() => {
            const open = tickets.filter((t) => ['open', 'in_progress', 'waiting_on_client'].includes(t.status));
            const unread = tickets.filter((t) => t.unread).length;
            return (
              <Link href="/dashboard/support" className="mb-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-white/20 transition-colors">
                <div>
                  <p className="font-semibold">Need help or a change on your website?</p>
                  <p className="mt-1 text-sm text-gray-400">
                    {open.length ? `${open.length} open request(s)` : 'Raise a support request and track it here.'}
                    {unread > 0 && <span className="ml-2 rounded-full bg-cyan-500/20 px-2 py-0.5 text-xs font-semibold text-cyan-300">{unread} new repl{unread > 1 ? 'ies' : 'y'}</span>}
                  </p>
                </div>
                <span className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-4 py-2.5 text-sm font-semibold text-black">Support</span>
              </Link>
            );
          })()}

          {/* ========== PROJECTS SECTION ========== */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-4">My Projects</h2>
            {projects.length === 0 ? (
              <p className="text-gray-400">No projects yet.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {projects.map((project) => (
                  <div key={project._id} className="bg-gray-800 p-6 rounded-lg">
                    <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                    <p className="text-gray-400 mb-2">
                      {project.description?.substring(0, 100)}
                    </p>
                    <div className="flex justify-between items-center">
                      <span
                        className={`px-3 py-1 rounded text-xs ${
                          project.status === 'completed'
                            ? 'bg-green-600'
                            : project.status === 'in-progress'
                            ? 'bg-blue-600'
                            : project.status === 'on-hold'
                            ? 'bg-yellow-600'
                            : 'bg-gray-600'
                        }`}
                      >
                        {project.status}
                      </span>
                      <Link
                        href={`/dashboard/projects/view?id=${project._id}`}
                        className="text-blue-400 hover:underline text-sm"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ========== INVOICES & PAYMENTS ========== */}
          {invoices.length > 0 && (
            <section className="mb-12">
              <div className="flex flex-wrap items-end justify-between gap-2 mb-4">
                <h2 className="text-2xl font-bold">Invoices & Payments</h2>
                {(() => {
                  const totalDue = invoices.filter((i) => OPEN_STATUSES.includes(i.status)).reduce((s, i) => s + amountDue(i), 0);
                  return totalDue > 0 ? <p className="text-sm text-gray-400">Total due: <span className="text-white font-semibold">{formatINR(totalDue)}</span></p> : <p className="text-sm text-emerald-400">All paid ✓</p>;
                })()}
              </div>
              <div className="space-y-3">
                {invoices.map((inv) => {
                  const open = OPEN_STATUSES.includes(inv.status) && amountDue(inv) > 0;
                  return (
                    <Link
                      key={inv._id}
                      href={`/dashboard/invoices/view?id=${inv._id}`}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border transition-all ${open ? 'bg-cyan-500/5 border-cyan-500/30 hover:border-cyan-400/60' : 'bg-white/[0.03] border-white/10 hover:border-white/20'}`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold truncate">{inv.title || inv.number}</h3>
                          <InvoiceStatusBadge invoice={inv} />
                        </div>
                        <p className="text-gray-400 text-xs mt-1">
                          <span className="font-mono">{inv.number}</span> · {formatINR(inv.total)}
                          {open ? ` · ${dueLabel(inv)}` : inv.paidAt ? ` · Paid ${formatDate(inv.paidAt)}` : ''}
                        </p>
                      </div>
                      <span className={`shrink-0 text-sm font-semibold ${open ? 'px-4 py-2 rounded-xl text-black bg-gradient-to-r from-cyan-400 to-blue-500' : 'text-cyan-400'}`}>
                        {open ? `Pay ${formatINR(amountDue(inv))}` : 'Receipt →'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* ========== AGREEMENTS SECTION ========== */}
          <section>
            <h2 className="text-2xl font-bold mb-4">My Agreements</h2>
            {agreements.length === 0 ? (
              <p className="text-gray-400">No agreements yet.</p>
            ) : (
              <div className="space-y-3">
                {agreements.map((agreement) => {
                  const pending = AWAITING_CLIENT.includes(agreement.status);
                  return (
                    <Link
                      key={agreement._id}
                      href={`/dashboard/agreements/view?id=${agreement._id}`}
                      className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border transition-all ${
                        pending
                          ? 'bg-cyan-500/5 border-cyan-500/30 hover:border-cyan-400/60'
                          : 'bg-white/[0.03] border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold truncate">{agreement.title}</h3>
                          <StatusBadge status={agreement.status} />
                        </div>
                        <p className="text-gray-400 text-xs mt-1">
                          {agreement.number && <span className="font-mono">{agreement.number} · </span>}
                          {agreement.total > 0 && <span className="text-gray-200">{formatINR(agreement.total)} · </span>}
                          {pending && agreement.validUntil
                            ? `Valid until ${formatDate(agreement.validUntil)}`
                            : `Updated ${formatDate(agreement.updatedAt || agreement.createdAt)}`}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-sm font-semibold ${
                          pending
                            ? 'px-4 py-2 rounded-xl text-black bg-gradient-to-r from-cyan-400 to-blue-500'
                            : 'text-cyan-400'
                        }`}
                      >
                        {pending ? 'Review & Sign' : 'View →'}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}