import { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { FiUpload, FiFile } from 'react-icons/fi';
import { resumeAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const Resume = () => {
  const [resume, setResume] = useState(null);
  const [pasteText, setPasteText] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  const fetchResume = async () => {
    try {
      const res = await resumeAPI.get();
      setResume(res.data.data);
    } catch {
      setResume(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    setUploading(true);
    try {
      const res = await resumeAPI.upload(file);
      setResume(res.data.data);
      toast.success('Resume uploaded and parsed successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleSaveText = async () => {
    if (pasteText.trim().length < 50) {
      toast.error('Resume text must be at least 50 characters');
      return;
    }
    setSaving(true);
    try {
      const res = await resumeAPI.saveText(pasteText);
      setResume(res.data.data);
      setPasteText('');
      toast.success('Resume saved successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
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
      <h1 className="text-2xl font-bold text-slate-900">Resume</h1>
      <p className="mt-1 text-slate-600">Upload your PDF resume or paste the text directly</p>

      <div className="mt-8 card">
        <h2 className="mb-4 font-semibold text-slate-900">Upload PDF</h2>
        <label
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 transition hover:border-primary-400 hover:bg-primary-50/30 ${uploading ? 'pointer-events-none opacity-60' : ''}`}
        >
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleUpload}
            disabled={uploading}
          />
          {uploading ? (
            <LoadingSpinner size="md" />
          ) : (
            <>
              <FiUpload className="h-10 w-10 text-primary-500" />
              <p className="mt-3 text-sm font-medium text-slate-700">Click to upload PDF (max 5MB)</p>
              <p className="mt-1 text-xs text-slate-500">Text will be extracted automatically</p>
            </>
          )}
        </label>
      </div>

      <div className="mt-6 card">
        <h2 className="mb-4 font-semibold text-slate-900">Or Paste Resume Text</h2>
        <textarea
          className="input-field min-h-[200px] resize-y"
          placeholder="Paste your resume content here..."
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
        />
        <button
          type="button"
          onClick={handleSaveText}
          disabled={saving}
          className="btn-primary mt-4"
        >
          {saving ? 'Saving...' : 'Save Resume Text'}
        </button>
      </div>

      {resume && (
        <div className="mt-6 card">
          <div className="mb-3 flex items-center gap-2 text-emerald-600">
            <FiFile className="h-5 w-5" />
            <span className="text-sm font-semibold">Current Resume</span>
          </div>
          <p className="text-sm text-slate-500">
            {resume.fileName} · Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
          </p>
          <div className="mt-4 max-h-64 overflow-y-auto rounded-lg bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
            {resume.preview || resume.resumeText?.slice(0, 500)}
          </div>
        </div>
      )}
    </div>
  );
};

export default Resume;
