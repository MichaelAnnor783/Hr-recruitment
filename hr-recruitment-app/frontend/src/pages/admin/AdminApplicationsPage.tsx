import React, { useEffect, useState } from 'react';
import { applicationsAPI } from '../../services/api';
import type { Application } from '../../types';
import { ChevronDown } from 'lucide-react';

const statuses = ['APPLIED','UNDER_REVIEW','SHORTLISTED','INTERVIEW_SCHEDULED','REJECTED','HIRED'];
const statusColors: Record<string, string> = {
  APPLIED: 'bg-blue-50 text-blue-700',
  UNDER_REVIEW: 'bg-yellow-50 text-yellow-700',
  SHORTLISTED: 'bg-purple-50 text-purple-700',
  INTERVIEW_SCHEDULED: 'bg-indigo-50 text-indigo-700',
  REJECTED: 'bg-red-50 text-red-700',
  HIRED: 'bg-green-50 text-green-700',
};

const AdminApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchApps = async () => {
    setLoading(true);
    try {
      const r = await applicationsAPI.getJobApplications('all', { status: filterStatus || undefined });
      setApplications(r.data.data || r.data);
    } catch { setApplications([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchApps(); }, [filterStatus]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await applicationsAPI.updateStatus(id, status);
      setApplications(prev => prev.map(a => a.id === id ? { ...a, status: status as any } : a));
    } catch { alert('Failed to update status'); }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Applications</h1>
          <p className="text-gray-500 mt-1">Review and manage candidate applications</p>
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
          <option value="">All statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 h-16 animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr className="text-left text-xs text-gray-500">
                <th className="px-6 py-3 font-medium">Applicant</th>
                <th className="px-6 py-3 font-medium">Position</th>
                <th className="px-6 py-3 font-medium">Applied</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.map(app => (
                <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{app.applicant?.name || '—'}</p>
                    <p className="text-xs text-gray-400">{app.applicant?.email}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{app.job?.title || '—'}</td>
                  <td className="px-6 py-4 text-gray-400">{new Date(app.appliedAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[app.status] || ''}`}>{app.status.replace('_', ' ')}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="relative inline-block">
                      <select value={app.status} onChange={e => updateStatus(app.id, e.target.value)} className="appearance-none pr-7 pl-3 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white">
                        {statuses.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                      </select>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
                    </div>
                  </td>
                </tr>
              ))}
              {applications.length === 0 && <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No applications found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default AdminApplicationsPage;
