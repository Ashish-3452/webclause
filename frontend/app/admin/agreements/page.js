'use client';

import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminAgreements() {
  const [agreements, setAgreements] = useState([]);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editAgreement, setEditAgreement] = useState(null);
  const [form, setForm] = useState({
    title: '',
    clientId: '',
    projectId: '',
    scopeOfWork: '',
    paymentTerms: '',
    timeline: { start: '', end: '' },
    status: 'draft',
  });

  const getToken = () => localStorage.getItem('token');

  const fetchAgreements = async () => {
  try {
    const res = await fetch(`${API}/agreements`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    // सुनिश्चित करें कि data एक array है, वरना खाली array रखें
    setAgreements(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    setAgreements([]);   // एरर होने पर खाली array
  } finally {
    setLoading(false);
  }
};

const fetchClients = async () => {
  try {
    const res = await fetch(`${API}/clients`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error('Failed to fetch clients');
    const data = await res.json();
    setClients(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    setClients([]);
  }
};

const fetchProjects = async () => {
  try {
    const res = await fetch(`${API}/projects`, {
      headers: { 'Authorization': `Bearer ${getToken()}` },
    });
    if (!res.ok) throw new Error('Failed to fetch projects');
    const data = await res.json();
    setProjects(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    setProjects([]);
  }
};
  useEffect(() => {
    fetchAgreements();
    fetchClients();
    fetchProjects();
  }, []);

  const resetForm = () => {
    setForm({ title: '', clientId: '', projectId: '', scopeOfWork: '', paymentTerms: '', timeline: { start: '', end: '' }, status: 'draft' });
    setEditAgreement(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editAgreement ? `${API}/agreements/${editAgreement._id}` : `${API}/agreements`;
      const method = editAgreement ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `HTTP ${res.status}`);
      }
      fetchAgreements();
      resetForm();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (agreement) => {
    setEditAgreement(agreement);
    setForm({
      title: agreement.title,
      clientId: agreement.clientId?._id || '',
      projectId: agreement.projectId?._id || '',
      scopeOfWork: agreement.scopeOfWork || '',
      paymentTerms: agreement.paymentTerms || '',
      timeline: agreement.timeline || { start: '', end: '' },
      status: agreement.status,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this agreement?')) {
      try {
        const res = await fetch(`${API}/agreements/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${getToken()}` },
        });
        if (res.ok) fetchAgreements();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filtered = agreements.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    (a.clientId?.name && a.clientId.name.toLowerCase().includes(search.toLowerCase()))
  );

  const statusColor = (status) => {
    switch (status) {
      case 'draft': return 'bg-gray-600';
      case 'sent': return 'bg-blue-600';
      case 'signed': return 'bg-green-600';
      case 'completed': return 'bg-purple-600';
      default: return 'bg-gray-600';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Agreements</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-blue-600 px-4 py-2 rounded">
          New Agreement
        </button>
      </div>
      <input
        type="text"
        placeholder="Search agreements..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full p-3 mb-6 bg-gray-800 text-white rounded border border-gray-700"
      />
      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-gray-300">
            <thead className="bg-gray-800">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Client</th>
                <th className="p-3">Project</th>
                <th className="p-3">Status</th>
                <th className="p-3">Created</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((agreement) => (
                <tr key={agreement._id} className="border-b border-gray-700">
                  <td className="p-3">{agreement.title}</td>
                  <td className="p-3">{agreement.clientId?.name || 'N/A'}</td>
                  <td className="p-3">{agreement.projectId?.title || 'N/A'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${statusColor(agreement.status)}`}>
                      {agreement.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm">{new Date(agreement.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleEdit(agreement)} className="bg-blue-600 px-3 py-1 rounded text-sm">Edit</button>
                    <button onClick={() => handleDelete(agreement._id)} className="bg-red-600 px-3 py-1 rounded text-sm">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* नया / एडिट एग्रीमेंट मोडल */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editAgreement ? 'Edit Agreement' : 'New Agreement'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text" placeholder="Agreement Title" required
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded"
              />
              <select
                value={form.clientId} required
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded"
              >
                <option value="">Select Client</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.email})</option>
                ))}
              </select>
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded"
              >
                <option value="">Select Project (optional)</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>{p.title}</option>
                ))}
              </select>
              <textarea
                placeholder="Scope of Work"
                value={form.scopeOfWork} onChange={(e) => setForm({ ...form, scopeOfWork: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded" rows="4"
              ></textarea>
              <textarea
                placeholder="Payment Terms"
                value={form.paymentTerms} onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded" rows="3"
              ></textarea>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Start Date</label>
                  <input
                    type="date" value={form.timeline?.start?.split('T')[0] || ''}
                    onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, start: e.target.value } })}
                    className="w-full p-3 bg-gray-700 rounded"
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-400">End Date</label>
                  <input
                    type="date" value={form.timeline?.end?.split('T')[0] || ''}
                    onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, end: e.target.value } })}
                    className="w-full p-3 bg-gray-700 rounded"
                  />
                </div>
              </div>
              <select
                value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded"
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="signed">Signed</option>
                <option value="completed">Completed</option>
              </select>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="bg-green-600 px-4 py-2 rounded">
                  {editAgreement ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="bg-gray-600 px-4 py-2 rounded">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}