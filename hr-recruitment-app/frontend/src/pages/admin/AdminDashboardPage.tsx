import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import type { DashboardStats } from '../../types';
import { Users, Briefcase, FileText, Calendar, TrendingUp, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const statCards = (stats: DashboardStats) => [
  { label: 'Total Jobs',         value: stats.totalJobs,         icon: Briefcase, color: 'text-blue-600',   bg: 'bg-blue-50' },
  { label: 'Total Applicants',   value: stats.totalApplicants,   icon: Users,     color: 'text-purple-600', bg: 'bg-purple-50' },
  { label: 'Total Applications', value: stats.totalApplications, icon: FileText,  color: 'text-indigo-600', bg: 'bg-indigo-50' },
  { label: 'Interviews',         value: stats.totalInterviews,   icon: Calendar,  color: 'text-green-600',  bg: 'bg-green-50' },
  { label: 'Shortlisting Rate',  value: stats.shortlistingRate,  icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
];

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6'];

const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboardStats()
      .then(r => setStats(r.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 h-28 animate-pulse" />)}
      </div>
    </main>
  );

  if (!stats) return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
      <p className="text-gray-500">Failed to load dashboard data. Make sure the backend is running.</p>
    </main>
  );

  const appStatusData = Object.entries(stats.applicationsByStatus).map(([name, value]) => ({ name: name.replace('_', ' '), value }));
  const jobStatusData = Object.entries(stats.jobsByStatus).map(([name, value]) => ({ name, value }));

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
      <p className="text-gray-500 mb-8">Overview of recruitment activity</p>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {statCards(stats).map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Applications by status */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Applications by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={appStatusData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {appStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Jobs by status */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Jobs by Status</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={jobStatusData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {jobStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent applications */}
      {stats.recentApplications?.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2"><Award className="w-4 h-4 text-primary-500" />Recent Applications</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-3 font-medium">Applicant</th>
                  <th className="pb-3 font-medium">Position</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentApplications.map(app => (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="py-3 text-gray-900">{app.applicant?.name || '—'}</td>
                    <td className="py-3 text-gray-600">{app.job?.title || '—'}</td>
                    <td className="py-3">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">{app.status.replace('_', ' ')}</span>
                    </td>
                    <td className="py-3 text-gray-400">{new Date(app.appliedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
};

export default AdminDashboardPage;
