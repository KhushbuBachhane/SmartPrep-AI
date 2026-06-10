import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FiTrash2, FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { sessionAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const History = () => {
  const [sessions, setSessions] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSessions = async () => {
    try {
      const res = await sessionAPI.getAll();
      setSessions(res.data.data);
    } catch {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this session?')) return;
    try {
      await sessionAPI.delete(id);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      toast.success('Session deleted');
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
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Interview History</h1>
      <p className="mt-1 text-slate-600">Review past sessions, questions, scores, and feedback</p>

      {sessions.length === 0 ? (
        <div className="mt-12 text-center text-slate-500">No interview sessions yet.</div>
      ) : (
        <div className="mt-8 space-y-4">
          {sessions.map((session) => {
            const expanded = expandedId === session._id;
            const answered = session.answers?.length || 0;
            return (
              <div key={session._id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900">
                      {session.sessionType === 'mock' ? 'Mock Interview' : 'Generated Questions'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(session.createdAt).toLocaleString()} · {session.questions?.length || 0}{' '}
                      questions
                      {answered > 0 && ` · ${answered} answered`}
                    </p>
                    {session.averageScore > 0 && (
                      <p className="mt-2 text-sm font-medium text-primary-600">
                        Average Score: {session.averageScore}/10
                      </p>
                    )}
                    {session.feedback && (
                      <p className="mt-1 text-sm text-slate-600">{session.feedback}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : session._id)}
                      className="btn-secondary py-2"
                    >
                      {expanded ? <FiChevronUp /> : <FiChevronDown />}
                      {expanded ? 'Hide' : 'Details'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(session._id)}
                      className="rounded-lg p-2.5 text-red-500 hover:bg-red-50"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="mt-6 space-y-6 border-t border-slate-100 pt-6">
                    <div>
                      <h4 className="mb-3 text-sm font-semibold text-slate-900">Questions</h4>
                      <div className="space-y-2">
                        {(session.questions || []).slice(0, 5).map((q, i) => (
                          <p key={q.id || i} className="text-sm text-slate-600">
                            <span className="font-medium capitalize text-slate-500">[{q.category}]</span>{' '}
                            {q.question}
                          </p>
                        ))}
                        {(session.questions?.length || 0) > 5 && (
                          <p className="text-xs text-slate-400">
                            +{session.questions.length - 5} more questions
                          </p>
                        )}
                      </div>
                    </div>

                    {session.answers?.length > 0 && (
                      <div>
                        <h4 className="mb-3 text-sm font-semibold text-slate-900">Your Answers & Scores</h4>
                        <div className="space-y-4">
                          {session.answers.map((a, i) => (
                            <div key={i} className="rounded-lg bg-slate-50 p-4">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-800 line-clamp-2">{a.question}</p>
                                <span className="ml-4 shrink-0 rounded-full bg-primary-100 px-3 py-1 text-sm font-bold text-primary-700">
                                  {a.score}/10
                                </span>
                              </div>
                              <p className="mt-2 text-xs text-slate-500">Your answer:</p>
                              <p className="text-sm text-slate-600 line-clamp-3">{a.userAnswer}</p>
                              {a.feedback && (
                                <p className="mt-2 text-sm text-slate-700">{a.feedback}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default History;
