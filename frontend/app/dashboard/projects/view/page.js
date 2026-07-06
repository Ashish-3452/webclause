'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../../context/AuthContext';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

function ProjectContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id');
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [project, setProject] = useState(null);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'client')) {
      router.push('/login');
      return;
    }
    if (!id) return;

    const fetchProject = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API}/client/projects/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to load project');
        const data = await res.json();
        setProject(data);
      } catch (err) {
        console.error(err);
      } finally {
        setFetching(false);
      }
    };

    fetchProject();
  }, [id, user, authLoading, router]);

  if (authLoading || fetching) {
    return <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>;
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center">
        <p className="text-xl mb-4">Project not found</p>
        <Link href="/dashboard" className="text-blue-400 hover:underline">Back to Dashboard</Link>
      </div>
    );
  }

  const totalMilestones = project.milestones?.length || 0;
  const completedMilestones = project.milestones?.filter(m => m.completed).length || 0;
  const progressPercent = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-5xl mx-auto">
        <nav className="mb-6 text-sm text-gray-400">
          <Link href="/dashboard" className="hover:text-blue-400">Dashboard</Link> / {project.title}
        </nav>

        <h1 className="text-3xl font-bold mb-2">{project.title}</h1>
        <p className="text-gray-400 mb-6">{project.description || 'No description provided.'}</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded">
            <span className="text-gray-400 text-sm">Status</span>
            <div className="text-xl font-semibold mt-1 capitalize">{project.status}</div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <span className="text-gray-400 text-sm">Start Date</span>
            <div className="text-xl font-semibold mt-1">
              {project.timeline?.start ? new Date(project.timeline.start).toLocaleDateString() : 'N/A'}
            </div>
          </div>
          <div className="bg-gray-800 p-4 rounded">
            <span className="text-gray-400 text-sm">End Date</span>
            <div className="text-xl font-semibold mt-1">
              {project.timeline?.end ? new Date(project.timeline.end).toLocaleDateString() : 'N/A'}
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>Overall Progress</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-4">
            <div
              className="bg-blue-500 h-4 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Milestones</h2>
          {project.milestones && project.milestones.length > 0 ? (
            <ul className="space-y-3">
              {project.milestones.map((milestone, index) => (
                <li key={index} className="bg-gray-800 p-4 rounded flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input type="checkbox" checked={milestone.completed} disabled className="w-5 h-5 accent-green-500" />
                    <span className={milestone.completed ? 'line-through text-gray-400' : ''}>
                      {milestone.title}
                    </span>
                  </div>
                  {milestone.completed ? (
                    <span className="text-green-400 text-sm">✓ Completed</span>
                  ) : (
                    <span className="text-yellow-400 text-sm">⏳ Pending</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-400">No milestones added yet.</p>
          )}
        </div>

        <div className="mt-8">
          <Link href="/dashboard" className="text-blue-400 hover:underline">← Back to Dashboard</Link>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">Loading...</div>}>
      <ProjectContent />
    </Suspense>
  );
}