import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { jobAPI, aiAPI } from '../services/api';
import QuestionCard from '../components/QuestionCard';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORY_TABS = ['all', 'hr', 'technical', 'behavioral', 'project'];

const InterviewGenerator = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [questions, setQuestions] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [generatingAnswers, setGeneratingAnswers] = useState(false);

  useEffect(() => {
    jobAPI
      .getAll()
      .then((res) => {
        setJobs(res.data.data);
        if (res.data.data.length > 0) {
          setSelectedJobId(res.data.data[0]._id);
        }
      })
      .catch(() => toast.error('Failed to load jobs'))
      .finally(() => setLoadingJobs(false));
  }, []);

  const handleGenerate = async () => {
    if (!selectedJobId) {
      toast.error('Please select a job description');
      return;
    }
    setGenerating(true);
    try {
      const res = await aiAPI.generateQuestions(selectedJobId);
      setQuestions(res.data.data.questions);
      setSessionId(res.data.data.sessionId);
      toast.success('30 interview questions generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateAnswers = async () => {
    if (!sessionId) return;
    setGeneratingAnswers(true);
    try {
      const res = await aiAPI.generateAnswers(sessionId);
      setQuestions(res.data.data.questions);
      toast.success('Sample answers generated for all questions');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate answers');
    } finally {
      setGeneratingAnswers(false);
    }
  };

  const filtered =
    activeTab === 'all' ? questions : questions.filter((q) => q.category === activeTab);

  const counts = {
    hr: questions.filter((q) => q.category === 'hr').length,
    technical: questions.filter((q) => q.category === 'technical').length,
    behavioral: questions.filter((q) => q.category === 'behavioral').length,
    project: questions.filter((q) => q.category === 'project').length,
  };

  if (loadingJobs) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">AI Interview Generator</h1>
      <p className="mt-1 text-slate-600">
        Generate 30 personalized questions: 10 HR, 10 Technical, 5 Behavioral, 5 Project-based
      </p>

      <div className="mt-8 card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-sm font-medium text-slate-700">Job Description</label>
            <select
              className="input-field"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
            >
              <option value="">Select a job...</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || !selectedJobId}
            className="btn-primary shrink-0"
          >
            {generating ? 'Generating...' : 'Generate Questions'}
          </button>
        </div>
        {jobs.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            Add a job description first from the Job Description page.
          </p>
        )}
      </div>

      {questions.length > 0 && (
        <>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
                    activeTab === tab
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
                >
                  {tab === 'all' ? `All (${questions.length})` : `${tab} (${counts[tab] || 0})`}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleGenerateAnswers}
              disabled={generatingAnswers}
              className="btn-secondary"
            >
              {generatingAnswers ? 'Generating Answers...' : 'Generate Sample Answers'}
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {filtered.map((q, i) => (
              <QuestionCard key={q.id} question={q} index={i} showAnswer />
            ))}
          </div>
        </>
      )}

      {generating && (
        <div className="mt-12 flex flex-col items-center gap-4 text-center">
          <LoadingSpinner size="lg" />
          <p className="text-slate-600">AI is crafting your personalized questions...</p>
        </div>
      )}
    </div>
  );
};

export default InterviewGenerator;
