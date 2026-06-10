import { FiChevronDown, FiChevronUp } from 'react-icons/fi';
import { useState } from 'react';

const categoryColors = {
  hr: 'bg-blue-100 text-blue-800',
  technical: 'bg-purple-100 text-purple-800',
  behavioral: 'bg-amber-100 text-amber-800',
  project: 'bg-emerald-100 text-emerald-800',
};

const QuestionCard = ({ question, index, showAnswer = false }) => {
  const [expanded, setExpanded] = useState(false);
  const hasAnswer = question.sampleAnswer?.trim();

  return (
    <div className="card transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Q{index + 1}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${categoryColors[question.category] || 'bg-slate-100 text-slate-800'}`}
            >
              {question.category}
            </span>
          </div>
          <p className="text-sm font-medium leading-relaxed text-slate-800">{question.question}</p>
        </div>
        {showAnswer && hasAnswer && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label={expanded ? 'Hide answer' : 'Show answer'}
          >
            {expanded ? <FiChevronUp /> : <FiChevronDown />}
          </button>
        )}
      </div>
      {showAnswer && hasAnswer && expanded && (
        <div className="mt-4 rounded-lg border border-primary-100 bg-primary-50/50 p-4">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary-700">
            Sample Answer
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {question.sampleAnswer}
          </p>
        </div>
      )}
    </div>
  );
};

export default QuestionCard;
