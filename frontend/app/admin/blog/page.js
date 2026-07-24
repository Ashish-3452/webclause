'use client';

import { useState, useEffect } from 'react';

const SECTIONS = ['hero', 'stats', 'services', 'pricing', 'testimonials', 'portfolio'];

export default function AdminBlog() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editBlog, setEditBlog] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', excerpt: '', coverImage: '', tags: '', status: 'draft' });
  const [message, setMessage] = useState('');

  useEffect(() => { fetchBlogs(); }, []);

  const getToken = () => localStorage.getItem('token');

  const fetchBlogs = async () => {
    try {
      const res = await fetch('/api/blog/admin', { headers: { 'Authorization': `Bearer ${getToken()}` } });
      const data = await res.json();
      setBlogs(Array.isArray(data) ? data : []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const resetForm = () => { setForm({ title: '', content: '', excerpt: '', coverImage: '', tags: '', status: 'draft' }); setEditBlog(null); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editBlog ? `/api/blog/${editBlog._id}` : '/api/blog';
    const method = editBlog ? 'PUT' : 'POST';
    const body = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };

    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error('Failed');
      setMessage(editBlog ? 'Updated!' : 'Created!');
      fetchBlogs();
      resetForm();
      setTimeout(() => setMessage(''), 3000);
    } catch (err) { setMessage('Error: ' + err.message); }
  };

  const handleEdit = (blog) => { setEditBlog(blog); setForm({ title: blog.title, content: blog.content, excerpt: blog.excerpt || '', coverImage: blog.coverImage || '', tags: (blog.tags || []).join(', '), status: blog.status }); setShowForm(true); };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this blog?')) {
      await fetch(`/api/blog/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${getToken()}` } });
      fetchBlogs();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Blog Posts</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="bg-blue-600 px-4 py-2 rounded">New Post</button>
      </div>
      {message && <div className="mb-4 px-4 py-2 bg-green-800 text-green-200 rounded">{message}</div>}
      {loading ? <p className="text-gray-400">Loading...</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-gray-300">
            <thead className="bg-gray-800"><tr><th className="p-3">Title</th><th className="p-3">Status</th><th className="p-3">Date</th><th className="p-3">Actions</th></tr></thead>
            <tbody>
              {blogs.map(b => (
                <tr key={b._id} className="border-b border-gray-700">
                  <td className="p-3">{b.title}</td>
                  <td className="p-3"><span className={`px-2 py-1 rounded text-xs ${b.status === 'published' ? 'bg-green-600' : 'bg-gray-600'}`}>{b.status}</span></td>
                  <td className="p-3 text-sm">{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td className="p-3 flex gap-2">
                    <button onClick={() => handleEdit(b)} className="bg-blue-600 px-3 py-1 rounded text-sm">Edit</button>
                    <button onClick={() => handleDelete(b._id)} className="bg-red-600 px-3 py-1 rounded text-sm">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg w-full max-w-2xl max-h-screen overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{editBlog ? 'Edit Blog' : 'New Blog'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Title" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full p-3 bg-gray-700 rounded" />
              <textarea placeholder="Content (HTML allowed)" required rows="10" value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="w-full p-3 bg-gray-700 rounded"></textarea>
              <input type="text" placeholder="Excerpt" value={form.excerpt} onChange={e => setForm({...form, excerpt: e.target.value})} className="w-full p-3 bg-gray-700 rounded" />
              <input type="text" placeholder="Cover Image URL" value={form.coverImage} onChange={e => setForm({...form, coverImage: e.target.value})} className="w-full p-3 bg-gray-700 rounded" />
              <input type="text" placeholder="Tags (comma separated)" value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} className="w-full p-3 bg-gray-700 rounded" />
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="w-full p-3 bg-gray-700 rounded">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="bg-green-600 px-4 py-2 rounded">{editBlog ? 'Update' : 'Create'}</button>
                <button type="button" onClick={resetForm} className="bg-gray-600 px-4 py-2 rounded">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}