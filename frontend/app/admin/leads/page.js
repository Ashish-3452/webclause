'use client';

import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API}/leads`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      setLeads(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = leads.filter(l =>
    l.email?.toLowerCase().includes(search.toLowerCase()) ||
    l.name?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (status) => {
    switch (status) {
      case 'new': return 'bg-blue-500/20 text-blue-400';
      case 'contacted': return 'bg-yellow-500/20 text-yellow-400';
      case 'converted': return 'bg-green-500/20 text-green-400';
      case 'closed': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Leads</h1>
        <span className="text-sm text-gray-400">{filtered.length} total</span>
      </div>

      <input
        type="text"
        placeholder="Search leads by name or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 mb-6 bg-gray-800 text-white rounded-lg border border-gray-700 focus:border-cyan-500 outline-none"
      />

      {loading ? (
        <div className="text-center py-10">
          <div className="w-8 h-8 border-3 border-gray-700 border-t-cyan-500 rounded-full animate-spin mx-auto"></div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-gray-300">
            <thead className="bg-gray-800/50">
              <tr>
                <th className="p-3 text-sm">Name</th>
                <th className="p-3 text-sm">Email</th>
                <th className="p-3 text-sm">Phone</th>
                <th className="p-3 text-sm">Source</th>
                <th className="p-3 text-sm">Status</th>
                <th className="p-3 text-sm">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead._id} className="border-b border-gray-800">
                  <td className="p-3">{lead.name || '-'}</td>
                  <td className="p-3">{lead.email}</td>
                  <td className="p-3">{lead.phone || '-'}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-gray-500/20 text-gray-400">
                      {lead.source}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] ${statusColor(lead.status)}`}>
                      {lead.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-gray-400">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}