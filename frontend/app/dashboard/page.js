'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Link from 'next/link';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [fetching, setFetching] = useState(true);

  // अगर लॉग इन नहीं है तो /login पर भेजें
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // क्लाइंट का डेटा लोड करें
  useEffect(() => {
    if (!user || user.role !== 'client') return;

    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { 'Authorization': `Bearer ${token}` };

        const [projRes, agreeRes] = await Promise.all([
          fetch(`${API}/client/projects`, { headers }),
          fetch(`${API}/client/agreements`, { headers }),
        ]);

        const projData = await projRes.json();
        const agreeData = await agreeRes.json();

        setProjects(Array.isArray(projData) ? projData : []);
        setAgreements(Array.isArray(agreeData) ? agreeData : []);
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

          {/* ========== AGREEMENTS SECTION ========== */}
          <section>
            <h2 className="text-2xl font-bold mb-4">My Agreements</h2>
            {agreements.length === 0 ? (
              <p className="text-gray-400">No agreements yet.</p>
            ) : (
              <div className="space-y-4">
                {agreements.map((agreement) => (
                  <div
                    key={agreement._id}
                    className="bg-gray-800 p-6 rounded-lg flex justify-between items-center"
                  >
                    <div>
                      <h3 className="text-xl font-semibold">{agreement.title}</h3>
                      <p className="text-gray-400 text-sm">
                        Status:{' '}
                        <span
                          className={`capitalize ${
                            agreement.status === 'signed'
                              ? 'text-green-400'
                              : agreement.status === 'sent'
                              ? 'text-blue-400'
                              : 'text-gray-400'
                          }`}
                        >
                          {agreement.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      {agreement.status === 'sent' ? (
                        <Link
                          href={`/dashboard/agreements/view?id=${agreement._id}`}
                          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm"
                        >
                          Review & Sign
                        </Link>
                      ) : (
                        <Link
                          href={`/dashboard/agreements/view?id=${agreement._id}`}
                          className="text-blue-400 hover:underline text-sm"
                        >
                          View Details
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}