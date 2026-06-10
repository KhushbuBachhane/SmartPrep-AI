import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFileText, FiBriefcase, FiCpu, FiMic } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { resumeAPI, jobAPI, sessionAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const quickLinks = [
  {
    to: '/resume',
    icon: FiFileText,
    title: 'Upload Resume',
    desc: 'Upload PDF or paste resume text',
    color: 'bg-blue-500',
  },
  {
    to: '/job-description',
    icon: FiBriefcase,
    title: 'Job Description',
    desc: 'Paste and save target job details',
    color: 'bg-amber-500',
  },
  {
    to: '/interview',
    icon: FiCpu,
    title: 'Generate Questions',
    desc: '30 AI-tailored interview questions',
    color: 'bg-purple-500',
  },
  {
    to: '/mock-interview',
    icon: FiMic,
    title: 'Mock Interview',
    desc: 'Practice with AI scoring & feedback',
    color: 'bg-emerald-500',
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ resume: false, jobs: 0, sessions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [resumeRes, jobsRes, sessionsRes] = await Promise.allSettled([
          resumeAPI.get(),
          jobAPI.getAll(),
          sessionAPI.getAll(),
        ]);
        setStats({
          resume: resumeRes.status === 'fulfilled',
          jobs: jobsRes.status === 'fulfilled' ? jobsRes.value.data.data.length : 0,
          sessions: sessionsRes.status === 'fulfilled' ? sessionsRes.value.data.data.length : 0,
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="mt-1 text-slate-600">Your AI-powered interview preparation hub</p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-slate-500">Resume</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.resume ? 'Uploaded' : 'Not set'}
          </p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Job Descriptions</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.jobs}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Interview Sessions</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{stats.sessions}</p>
        </div>
      </div>

      <h2 className="mb-4 text-lg font-semibold text-slate-900">Quick Actions</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map(({ to, icon: Icon, title, desc, color }) => (
          <Link
            key={to}
            to={to}
            className="card group transition hover:border-primary-200 hover:shadow-md"
          >
            <div className={`mb-4 inline-flex rounded-lg p-3 text-white ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-slate-900 group-hover:text-primary-600">{title}</h3>
            <p className="mt-1 text-sm text-slate-500">{desc}</p>
          </Link>
        ))}
      </div>

      {!stats.resume && (
        <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Get started by uploading your resume and adding a job description to unlock AI features.
        </div>
      )}
    </div>
  );
};

export default Dashboard;
