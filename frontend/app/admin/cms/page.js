'use client';

import { useState, useEffect } from 'react';
import api from '../../../utils/api';

const SECTIONS = ['hero', 'stats', 'services', 'pricing', 'testimonials', 'portfolio'];

export default function AdminCMS() {
  const [section, setSection] = useState('hero');
  const [data, setData] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSection();
  }, [section]);

  const fetchSection = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/cms/${section}`);
      setData(JSON.stringify(res.data.data, null, 2));
    } catch (err) {
      // सेक्शन नहीं मिला तो खाली JSON दिखाएँ
      setData('{\n  \n}');
    } finally {
      setLoading(false);
    }
  };
const handleSave = async () => {
  try {
    const parsed = JSON.parse(data);
    const token = localStorage.getItem('token');  // मैन्युअली टोकन लें

    const res = await fetch(`http://localhost:5000/api/cms/${section}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,   // सीधे भेजें
      },
      body: JSON.stringify({ data: parsed }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `HTTP ${res.status}`);
    }

    setMessage('Saved successfully!');
    setTimeout(() => setMessage(''), 3000);
  } catch (err) {
    setMessage(`Error: ${err.message}`);
  }
};

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Content Management</h1>
      <div className="flex gap-4 mb-6">
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          className="p-3 bg-gray-800 rounded text-white"
        >
          {SECTIONS.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <button
          onClick={handleSave}
          className="bg-green-600 px-6 py-2 rounded hover:bg-green-700"
        >
          Save
        </button>
      </div>
      {message && (
        <div className="mb-4 px-4 py-2 bg-green-800 text-green-200 rounded">{message}</div>
      )}
      {loading ? (
        <p className="text-gray-400">Loading...</p>
      ) : (
        <textarea
          value={data}
          onChange={(e) => setData(e.target.value)}
          rows={20}
          className="w-full p-4 bg-gray-800 text-white rounded font-mono text-sm"
        ></textarea>
      )}
      <p className="text-gray-400 mt-2 text-sm">
        Edit the JSON data for the selected section. Make sure it is valid JSON.
      </p>
    </div>
  );
}