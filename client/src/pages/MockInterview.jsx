import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiChevronRight, FiChevronLeft, FiAward } from 'react-icons/fi';
import { sessionAPI, aiAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MockInterview = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  useEffect(() => {
    sessionAPI
      .getAll()
      .then((res) => {
        const withQuestions = res.data.data.filter((s) => s.questions?.length > 0);
        setSessions(withQuestions);
        if (withQuestions.length > 0) {
          setSelectedSession(withQuestions[0]);
        }
      })
      .catch(() => toast.error('Failed to load sessions'))
      .finally(() => setLoading(false));
  }, []);

  const currentQuestion = selectedSession?.questions?.[currentIndex];
  const total = selectedSession?.questions?.length || 0;

  const handleEvaluate = async () => {
    if (!userAnswer.trim()) {
      toast.error('Please enter your answer');
      return;
    }
    setEvaluating(true);
    setEvaluation(null);
    try {
      const res = await aiAPI.evaluateAnswer({
        sessionId: selectedSession._id,
        questionId: currentQuestion.id,
        userAnswer,
      });
      setEvaluation(res.data.data.evaluation);
      toast.success(`Score: ${res.data.data.evaluation.score}/10`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Evaluation failed');
    } finally {
      setEvaluating(false);
    }
  };

  const goNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
      setUserAnswer('');
      setEvaluation(null);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setUserAnswer('');
      setEvaluation(null);
    }
  };

  const selectSession = async (id) => {
    try {
      const res = await sessionAPI.getOne(id);
      setSelectedSession(res.data.data);
      setCurrentIndex(0);
      setUserAnswer('');
      setEvaluation(null);
    } catch {
      toast.error('Failed to load session');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <h1 className="text-2xl font-bold text-slate-900">Mock Interview</h1>
        <p className="mt-4 text-slate-600">
          Generate interview questions first, then return here to practice.
        </p>
        <button type="button" onClick={() => navigate('/interview')} className="btn-primary mt-6">
          Generate Questions
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-slate-900">Mock Interview</h1>
      <p className="mt-1 text-slate-600">Answer one question at a time and get AI feedback</p>

      <div className="mt-6 card">
        <label className="mb-1 block text-sm font-medium text-slate-700">Select Session</label>
        <select
          className="input-field"
          value={selectedSession?._id || ''}
          onChange={(e) => selectSession(e.target.value)}
        >
          {sessions.map((s) => (
            <option key={s._id} value={s._id}>
              Session {new Date(s.createdAt).toLocaleDateString()} ({s.questions.length} questions)
            </option>
          ))}
        </select>
      </div>

      {currentQuestion && (
        <div className="mt-6 card">
          <div className="mb-4 flex items-center justify-between">
            <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold capitalize text-primary-800">
              {currentQuestion.category}
            </span>
            <span className="text-sm text-slate-500">
              Question {currentIndex + 1} of {total}
            </span>
          </div>

          <div className="mb-2 h-2 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-primary-600 transition-all"
              style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            />
          </div>

          <p className="mt-4 text-lg font-medium leading-relaxed text-slate-900">
            {currentQuestion.question}
          </p>

          <textarea
            className="input-field mt-6 min-h-[160px] resize-y"
            placeholder="Type your answer here..."
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            disabled={evaluating}
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleEvaluate}
              disabled={evaluating}
              className="btn-primary"
            >
              {evaluating ? 'Evaluating...' : 'Submit & Get Feedback'}
            </button>
            <button type="button" onClick={goPrev} disabled={currentIndex === 0} className="btn-secondary">
              <FiChevronLeft className="mr-1" /> Previous
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={currentIndex >= total - 1}
              className="btn-secondary"
            >
              Next <FiChevronRight className="ml-1" />
            </button>
          </div>
        </div>
      )}

      {evaluation && (
        <div className="mt-6 card border-primary-200">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-100">
              <FiAward className="h-7 w-7 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Your Score</p>
              <p className="text-3xl font-bold text-primary-600">{evaluation.score}/10</p>
            </div>
          </div>

          {evaluation.feedback && (
            <p className="mt-4 text-sm text-slate-700">{evaluation.feedback}</p>
          )}

          {evaluation.strengths?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-emerald-700">Strengths</p>
              <ul className="mt-1 list-inside list-disc text-sm text-slate-600">
                {evaluation.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.weaknesses?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-amber-700">Areas to Improve</p>
              <ul className="mt-1 list-inside list-disc text-sm text-slate-600">
                {evaluation.weaknesses.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.improvedAnswer && (
            <div className="mt-4 rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">Improved Answer</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {evaluation.improvedAnswer}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MockInterview;
