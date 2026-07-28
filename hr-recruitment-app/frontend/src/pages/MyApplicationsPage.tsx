import React, { useEffect, useState } from 'react';
import { applicationsAPI } from '../services/api';
import type { Application } from '../types';
import { FileText, Clock, CheckCircle, XCircle, AlertCircle, Calendar } from 'lucide-react';

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  APPLIED:             { label: 'Applied',            color: 'bg-blue-50 text-blue-700',   icon: FileText },
  UNDER_REVIEW:        { label: 'Under Review',        color: 'bg-yellow-50 text-yellow-700', icon: Clock },
  SHORTLISTED:         { label: 'Shortlisted',         color: 'bg-purple-50 text-purple-700', icon: AlertCircle },
  INTERVIEW_SCHEDULED: { label: 'Interview Scheduled', color: 'bg-indigo-50 text-indigo-700', icon: Calendar },
  REJECTED:            { label: 'Rejected',            color: 'bg-red-50 text-red-700',    icon: XCircle },
  HIRED:               { label: 'Hired 🎉',            color: 'bg-green-50 text-green-700', icon: CheckCircle },
};

const MyApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    applicationsAPI.getMyApplications()
      .then(r => setApplications(r.data.data || r.data))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Applications</h1>
      <p className="text-gray-500 mb-8">Track your job applications</p>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-1/2 mb-3" />
              <div className="h-4 bg-gray-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No applications yet</h3>
          <p className="text-gray-500 mt-1">Browse open positions and apply today</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const cfg = statusConfig[app.status] || statusConfig.APPLIED;
            const Icon = cfg.icon;
            return (
              <div key={app.id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-sm transition-shadow">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{app.job?.title || 'Position'}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">{app.job?.department} · {app.job?.location}</p>
                    <p className="text-xs text-gray-400 mt-1">Applied {new Date(app.appliedAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${cfg.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </span>
                </div>

                {app.interview && (
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-indigo-400" />
                    <span>Interview: {new Date(app.interview.scheduledDate).toLocaleDateString()} at {app.interview.scheduledTime} · {app.interview.mode.replace('_', ' ')}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default MyApplicationsPage;
