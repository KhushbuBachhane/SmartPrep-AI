import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiTrash2, FiPlus } from 'react-icons/fi';
import { jobAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const JobDescription = () => {
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await jobAPI.getAll();
      setJobs(res.data.data);
    } catch {
      toast.error('Failed to load job descriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error('Description is required');
      return;
    }
    setSaving(true);
    try {
      await jobAPI.create({ title: title || 'Job Description', description });
      setTitle('');
      setDescription('');
      toast.success('Job description saved');
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job description?')) return;
    try {
      await jobAPI.delete(id);
      toast.success('Deleted');
      setJobs((prev) => prev.filter((j) => j._id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900">Job Description</h1>
      <p className="mt-1 text-slate-600">Paste the job posting to personalize your interview prep</p>

      <form onSubmit={handleSave} className="mt-8 card space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Title (optional)</label>
          <input
            className="input-field"
            placeholder="e.g. Senior React Developer at Google"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Job Description *</label>
          <textarea
            className="input-field min-h-[240px] resize-y"
            placeholder="Paste the full job description here..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
          <FiPlus className="mr-2 h-4 w-4" />
          {saving ? 'Saving...' : 'Save Job Description'}
        </button>
      </form>

      {jobs.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">Saved Descriptions</h2>
          {jobs.map((job) => (
            <div key={job._id} className="card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{job.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(job.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(job._id)}
                  className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  aria-label="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
              <p className="mt-3 line-clamp-4 text-sm text-slate-600">{job.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobDescription;
