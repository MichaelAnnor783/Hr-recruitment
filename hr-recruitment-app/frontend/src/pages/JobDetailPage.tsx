import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobsAPI, applicationsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Job } from '../types';
import {
  Briefcase, MapPin, Clock, DollarSign, ArrowLeft, Send, AlertCircle, CheckCircle,
} from 'lucide-react';

const employmentTypes: Record<string, string> = {
  FULL_TIME: 'Full-time', PART_TIME: 'Part-time', CONTRACT: 'Contract',
  INTERNSHIP: 'Internship', REMOTE: 'Remote',
};

const JobDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!id) return;
    jobsAPI.getJob(id).then(r => setJob(r.data)).catch(() => setJob(null)).finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resumeFile) { setError('Please attach your resume'); return; }
    setApplying(true); setError('');
    try {
      // Convert file to base64 so it can be sent as JSON (avoids multer/multipart issues on serverless)
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(resumeFile);
      });

      await applicationsAPI.apply({
        jobId: id!,
        coverLetter,
        resumeBase64: base64,
        resumeMimeType: resumeFile.type,
        resumeFileName: resumeFile.name,
      });
      setApplied(true); setShowForm(false);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-1/2" />
        <div className="h-4 bg-gray-100 rounded w-1/3" />
        <div className="h-40 bg-gray-100 rounded mt-6" />
      </div>
    </div>
  );

  if (!job) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <h2 className="text-xl font-semibold text-gray-700">Job not found</h2>
      <button onClick={() => navigate('/jobs')} className="mt-4 text-primary-600 hover:underline text-sm">Back to jobs</button>
    </div>
  );

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" />Back
      </button>

      <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
            {employmentTypes[job.employmentType] || job.employmentType}
          </span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
            {job.status}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h1>
        {job.postedBy && <p className="text-sm text-gray-500 mb-5">Posted by {job.postedBy.name}</p>}

        <div className="grid sm:grid-cols-3 gap-4 mb-6 text-sm text-gray-600">
          <div className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-gray-400" />{job.department}</div>
          <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-gray-400" />{job.location}</div>
          {job.deadline && <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400" />Due {new Date(job.deadline).toLocaleDateString()}</div>}
          {(job.salaryMin || job.salaryMax) && (
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-gray-400" />
              {job.salaryMin && job.salaryMax ? `$${job.salaryMin.toLocaleString()} – $${job.salaryMax.toLocaleString()}` : job.salaryMin ? `From $${job.salaryMin.toLocaleString()}` : `Up to $${job.salaryMax!.toLocaleString()}`}
            </div>
          )}
        </div>

        <div className="prose prose-sm max-w-none">
          <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
          <p className="text-gray-700 whitespace-pre-wrap mb-6">{job.description}</p>
          <h3 className="font-semibold text-gray-900 mb-2">Requirements</h3>
          <p className="text-gray-700 whitespace-pre-wrap">{job.requirements}</p>
        </div>
      </div>

      {/* Apply section */}
      {applied ? (
        <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 rounded-xl px-6 py-4">
          <CheckCircle className="w-5 h-5" />
          <div>
            <p className="font-medium">Application submitted!</p>
            <p className="text-sm">We'll be in touch soon.</p>
          </div>
        </div>
      ) : user?.role === 'APPLICANT' || !isAuthenticated ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          {!isAuthenticated ? (
            <div className="text-center">
              <p className="text-gray-600 mb-4">Sign in to apply for this position</p>
              <button onClick={() => navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } })} className="px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors">
                Sign in to apply
              </button>
            </div>
          ) : !showForm ? (
            <div className="flex items-center justify-between">
              <p className="text-gray-700 font-medium">Ready to apply?</p>
              <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors">
                <Send className="w-4 h-4" />Apply now
              </button>
            </div>
          ) : (
            <form onSubmit={handleApply} className="space-y-4">
              <h3 className="font-semibold text-gray-900">Submit your application</h3>
              {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-4 py-3 text-sm">
                  <AlertCircle className="w-4 h-4" />{error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Resume *</label>
                <input type="file" accept=".pdf,.doc,.docx" required onChange={e => setResumeFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Cover letter (optional)</label>
                <textarea rows={5} value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Tell us why you're a great fit…"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={applying} className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors">
                  {applying ? 'Submitting…' : <><Send className="w-4 h-4" />Submit application</>}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </main>
  );
};

export default JobDetailPage;
