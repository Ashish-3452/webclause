'use client';

import { useState, useEffect } from 'react';
import api from '../../../utils/api';

export default function AdminClients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editClient, setEditClient] = useState(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients');
      setClients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      await api.put(`/clients/${id}`, data);
      fetchClients();
      setEditClient(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/clients/${id}`);
        fetchClients();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Clients</h1>
      <input
        type="text"
        placeholder="Search clients..."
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
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Company</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr key={client._id} className="border-b border-gray-700">
                  <td className="p-3">{client.name}</td>
                  <td className="p-3">{client.email}</td>
                  <td className="p-3">{client.phone || '-'}</td>
                  <td className="p-3">{client.company || '-'}</td>
                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => setEditClient(client)}
                      className="bg-blue-600 px-3 py-1 rounded text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(client._id)}
                      className="bg-red-600 px-3 py-1 rounded text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* एडिट मोडल */}
      {editClient && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-8 rounded-lg w-96">
            <h2 className="text-xl font-bold mb-4">Edit Client</h2>
            <input
              type="text"
              placeholder="Name"
              defaultValue={editClient.name}
              className="w-full p-3 mb-3 bg-gray-700 rounded"
              onChange={(e) => setEditClient({ ...editClient, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              defaultValue={editClient.email}
              className="w-full p-3 mb-3 bg-gray-700 rounded"
              onChange={(e) => setEditClient({ ...editClient, email: e.target.value })}
            />
            <input
              type="text"
              placeholder="Phone"
              defaultValue={editClient.phone}
              className="w-full p-3 mb-3 bg-gray-700 rounded"
              onChange={(e) => setEditClient({ ...editClient, phone: e.target.value })}
            />
            <input
              type="text"
              placeholder="Company"
              defaultValue={editClient.company}
              className="w-full p-3 mb-3 bg-gray-700 rounded"
              onChange={(e) => setEditClient({ ...editClient, company: e.target.value })}
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => handleUpdate(editClient._id, editClient)}
                className="bg-green-600 px-4 py-2 rounded"
              >
                Save
              </button>
              <button
                onClick={() => setEditClient(null)}
                className="bg-gray-600 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}