import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Briefcase, 
  Search, 
  Users, 
  Building2, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  TrendingUp, 
  FileText,
  UserCheck,
  Compass,
  Award
} from 'lucide-react';

const HomePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/jobs');
    }
  };

  const categories = [
    { title: 'Engineering & Tech', count: '140+ jobs', icon: Briefcase, color: 'bg-blue-50 text-blue-600' },
    { title: 'Human Resources', count: '45+ jobs', icon: Users, color: 'bg-purple-50 text-purple-600' },
    { title: 'Sales & Marketing', count: '85+ jobs', icon: TrendingUp, color: 'bg-green-50 text-green-600' },
    { title: 'Finance & Accounting', count: '60+ jobs', icon: Building2, color: 'bg-amber-50 text-amber-600' },
    { title: 'Product & Design', count: '50+ jobs', icon: Sparkles, color: 'bg-rose-50 text-rose-600' },
    { title: 'Executive & Admin', count: '30+ jobs', icon: ShieldCheck, color: 'bg-indigo-50 text-indigo-600' },
  ];

  const features = [
    {
      title: 'Smart Job Matching',
      description: 'Discover positions tailored precisely to your skill set, experience level, and career aspirations.',
      icon: Compass,
    },
    {
      title: 'Instant Application Tracking',
      description: 'Track your application status in real-time from review to interview scheduling and final offer.',
      icon: Clock,
    },
    {
      title: 'Verified Enterprise Employers',
      description: 'Connect directly with hiring managers and trusted organizations offering competitive packages.',
      icon: ShieldCheck,
    },
    {
      title: 'Streamlined Hiring Pipeline',
      description: 'Admins and HR recruiters can easily review, score, and schedule candidate interviews with ease.',
      icon: UserCheck,
    },
  ];

  const stats = [
    { label: 'Active Openings', value: '500+' },
    { label: 'Registered Candidates', value: '12,500+' },
    { label: 'Successful Placements', value: '98%' },
    { label: 'Top Companies', value: '150+' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* ─── HERO SECTION ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-primary-900 to-indigo-900 text-white py-20 lg:py-28">
        {/* Background decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary-500 opacity-20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500 opacity-20 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold uppercase tracking-wider text-blue-200 shadow-sm">
              <Sparkles className="h-4 w-4 text-blue-300" />
              <span>Next-Gen HR Recruitment Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              Connecting Top Talent with <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-300">Industry Leaders</span>
            </h1>

            <p className="text-lg sm:text-xl text-blue-100/90 max-w-2xl mx-auto leading-relaxed">
              Explore thousands of career opportunities or manage your company's recruitment pipeline seamlessly in one unified platform.
            </p>

            {/* Quick Job Search Bar */}
            <form onSubmit={handleSearch} className="mt-8 max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row items-center gap-2 p-2 bg-white rounded-2xl shadow-2xl border border-white/20">
                <div className="flex items-center gap-2 px-3 w-full text-gray-500">
                  <Search className="h-5 w-5 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Job title, keywords, or department..."
                    className="w-full py-2.5 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm sm:text-base"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-semibold rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg shrink-0"
                >
                  <span>Search Jobs</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Quick CTAs */}
            <div className="pt-4 flex flex-wrap justify-center items-center gap-4">
              <Link
                to="/jobs"
                className="px-6 py-3 bg-white text-primary-900 hover:bg-blue-50 font-medium rounded-xl text-sm shadow-md transition-colors flex items-center gap-2"
              >
                <Briefcase className="h-4 w-4 text-primary-600" />
                <span>Explore All Jobs</span>
              </Link>

              {isAuthenticated ? (
                <Link
                  to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/my-applications'}
                  className="px-6 py-3 bg-blue-800/60 hover:bg-blue-800/80 text-white font-medium rounded-xl text-sm border border-white/20 transition-colors flex items-center gap-2 backdrop-blur-sm"
                >
                  <FileText className="h-4 w-4" />
                  <span>{user?.role === 'ADMIN' ? 'Go to Dashboard' : 'My Applications'}</span>
                </Link>
              ) : (
                <Link
                  to="/register"
                  className="px-6 py-3 bg-blue-800/60 hover:bg-blue-800/80 text-white font-medium rounded-xl text-sm border border-white/20 transition-colors flex items-center gap-2 backdrop-blur-sm"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Create Account</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR ────────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-200 py-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-gray-50/50 border border-gray-100">
                <p className="text-3xl font-extrabold text-primary-600">{stat.value}</p>
                <p className="text-xs sm:text-sm font-medium text-gray-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── QUICK ACCESSIBILITY HUB ──────────────────────────────────────── */}
      <section className="py-12 bg-gray-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Quick Accessibility Hub</h2>
            <p className="text-sm text-gray-600 mt-1">Direct navigation shortcuts to key features across the platform.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/jobs"
              className="p-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-start gap-4 group"
            >
              <div className="p-3 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                <Briefcase className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">Browse Job Listings</h3>
                <p className="text-xs text-gray-500 mt-1">Search, filter, and apply for open positions.</p>
              </div>
            </Link>

            <Link
              to={isAuthenticated ? (user?.role === 'ADMIN' ? '/admin/applications' : '/my-applications') : '/login'}
              className="p-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-start gap-4 group"
            >
              <div className="p-3 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">Applications Portal</h3>
                <p className="text-xs text-gray-500 mt-1">Review application status or candidate resumes.</p>
              </div>
            </Link>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="p-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-start gap-4 group"
            >
              <div className="p-3 rounded-lg bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">User Profile</h3>
                <p className="text-xs text-gray-500 mt-1">Update contact details, resume, and experience.</p>
              </div>
            </Link>

            <Link
              to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/jobs'}
              className="p-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-start gap-4 group"
            >
              <div className="p-3 rounded-lg bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                  {user?.role === 'ADMIN' ? 'HR Admin Dashboard' : 'Career Portal'}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {user?.role === 'ADMIN' ? 'Manage recruitment metrics and users.' : 'Explore careers and apply today.'}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ─── FEATURED CATEGORIES ──────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">Explore Popular Categories</h2>
              <p className="text-gray-600 mt-2 text-sm sm:text-base">Find roles matching your domain expertise across top industries.</p>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700 mt-4 md:mt-0 transition-colors"
            >
              <span>View All Categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => (
              <div
                key={idx}
                onClick={() => navigate(`/jobs`)}
                className="p-6 rounded-2xl bg-gray-50 border border-gray-200 hover:bg-white hover:shadow-lg hover:border-primary-200 transition-all cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3.5 rounded-xl ${cat.color} group-hover:scale-105 transition-transform`}>
                    <cat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">{cat.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">{cat.count}</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-primary-600 group-hover:translate-x-1 transition-all" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── WHY CHOOSE HR PORTAL ─────────────────────────────────────────── */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-blue-50/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-gray-900">Built for Applicants & HR Teams</h2>
            <p className="text-gray-600 mt-3 text-base">
              A comprehensive recruitment management system designed for seamless job applications and efficient candidate evaluation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200/80 flex flex-col justify-between">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center mb-4">
                    <feat.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{feat.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{feat.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-1.5 text-xs font-semibold text-primary-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Feature Enabled</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CALL TO ACTION BANNER ────────────────────────────────────────── */}
      <section className="bg-primary-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight">Ready to Advance Your HR Recruitment?</h2>
            <p className="text-blue-100 text-base">
              Join thousands of job seekers and HR managers already using our platform for seamless talent acquisition.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                to="/jobs"
                className="px-6 py-3 bg-white text-primary-900 hover:bg-blue-50 font-bold rounded-xl text-sm shadow-lg transition-colors"
              >
                Browse Open Positions
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="px-6 py-3 bg-primary-700 hover:bg-primary-600 text-white font-semibold rounded-xl text-sm border border-primary-500 transition-colors"
                >
                  Create Free Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-gray-400 py-10 mt-auto border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-primary-500" />
              <span className="text-lg font-bold text-white">HR Recruitment System</span>
            </div>

            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <Link to="/jobs" className="hover:text-white transition-colors">Jobs</Link>
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
            </div>

            <p className="text-xs text-gray-500">
              &copy; {new Date().getFullYear()} HR Recruitment System. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
