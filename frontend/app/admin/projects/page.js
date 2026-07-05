'use client';

import { useState, useEffect } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({
    title: '',
    clientId: '',
    description: '',
    status: 'inquiry',
    milestones: [],
    timeline: { start: '', end: '' },
  });

  const getToken = () => localStorage.getItem('token');

  const fetchProjects = async () => {
    try {
      const res = await fetch(`${API}/projects`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setProjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await fetch(`${API}/clients`, {
        headers: { 'Authorization': `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error('Failed');
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setClients([]);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchClients();
  }, []);

  const resetForm = () => {
    setForm({
      title: '',
      clientId: '',
      description: '',
      status: 'inquiry',
      milestones: [],
      timeline: { start: '', end: '' },
    });
    setEditProject(null);
    setShowForm(false);
  };

  // माइलस्टोन हैंडलर
  const addMilestone = () => {
    setForm({
      ...form,
      milestones: [...form.milestones, { title: '', completed: false }],
    });
  };

  const updateMilestone = (index, value) => {
    const updated = [...form.milestones];
    updated[index].title = value;
    setForm({ ...form, milestones: updated });
  };

  const toggleMilestoneCompleted = (index) => {
    const updated = [...form.milestones];
    updated[index].completed = !updated[index].completed;
    setForm({ ...form, milestones: updated });
  };

  const removeMilestone = (index) => {
    const updated = form.milestones.filter((_, i) => i !== index);
    setForm({ ...form, milestones: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editProject ? `${API}/projects/${editProject._id}` : `${API}/projects`;
      const method = editProject ? 'PUT' : 'POST';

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
      fetchProjects();
      resetForm();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEdit = (project) => {
    setEditProject(project);
    setForm({
      title: project.title,
      clientId: project.clientId?._id || '',
      description: project.description || '',
      status: project.status,
      milestones: project.milestones || [],
      timeline: project.timeline || { start: '', end: '' },
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this project?')) {
      try {
        const res = await fetch(`${API}/projects/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${getToken()}` },
        });
        if (res.ok) fetchProjects();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    (p.clientId?.name && p.clientId.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Projects</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-blue-600 px-4 py-2 rounded">
          New Project
        </button>
      </div>
      <input
        type="text"
        placeholder="Search projects..."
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
                <th className="p-3">Status</th>
                <th className="p-3">Timeline</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((project) => (
                <tr key={project._id} className="border-b border-gray-700">
                  <td className="p-3">{project.title}</td>
                  <td className="p-3">{project.clientId?.name || 'N/A'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${
                      project.status === 'completed' ? 'bg-green-600' :
                      project.status === 'in-progress' ? 'bg-blue-600' :
                      project.status === 'on-hold' ? 'bg-yellow-600' : 'bg-gray-600'
                    }`}>
                      {project.status}
                    </span>
                  </td>
                  <td className="p-3 text-sm">
                    {project.timeline?.start ? new Date(project.timeline.start).toLocaleDateString() : '-'} —{' '}
                    {project.timeline?.end ? new Date(project.timeline.end).toLocaleDateString() : '-'}
                  </td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleEdit(project)} className="bg-blue-600 px-3 py-1 rounded text-sm">Edit</button>
                    <button onClick={() => handleDelete(project._id)} className="bg-red-600 px-3 py-1 rounded text-sm">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* मोडल – नया/एडिट प्रोजेक्ट */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editProject ? 'Edit Project' : 'New Project'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Project Title" required
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded" />
              <select value={form.clientId} required
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded">
                <option value="">Select Client</option>
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              <textarea placeholder="Description"
                value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded" rows="3"></textarea>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full p-3 bg-gray-700 rounded">
                <option value="inquiry">Inquiry</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On Hold</option>
              </select>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-400">Start Date</label>
                  <input type="date" value={form.timeline?.start?.split('T')[0] || ''}
                    onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, start: e.target.value } })}
                    className="w-full p-3 bg-gray-700 rounded" />
                </div>
                <div>
                  <label className="text-sm text-gray-400">End Date</label>
                  <input type="date" value={form.timeline?.end?.split('T')[0] || ''}
                    onChange={(e) => setForm({ ...form, timeline: { ...form.timeline, end: e.target.value } })}
                    className="w-full p-3 bg-gray-700 rounded" />
                </div>
              </div>

              {/* माइलस्टोन सेक्शन – Completed चेकबॉक्स के साथ */}
              <div>
                <label className="text-sm text-gray-400 block mb-2">Milestones</label>
                {form.milestones.map((m, index) => (
                  <div key={index} className="flex items-center gap-2 mb-2">
                    <input
                      type="text"
                      placeholder="Milestone title"
                      value={m.title}
                      onChange={(e) => updateMilestone(index, e.target.value)}
                      className="flex-1 p-2 bg-gray-700 rounded"
                    />
                    <label className="flex items-center gap-1 text-sm text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={m.completed}
                        onChange={() => toggleMilestoneCompleted(index)}
                        className="w-4 h-4 accent-green-500"
                      />
                      Completed
                    </label>
                    <button type="button" onClick={() => removeMilestone(index)}
                      className="bg-red-600 px-3 py-1 rounded text-sm">X</button>
                  </div>
                ))}
                <button type="button" onClick={addMilestone}
                  className="text-blue-400 text-sm hover:underline">+ Add Milestone</button>
              </div>

              <div className="flex gap-2 mt-4">
                <button type="submit" className="bg-green-600 px-4 py-2 rounded">
                  {editProject ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="bg-gray-600 px-4 py-2 rounded">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}