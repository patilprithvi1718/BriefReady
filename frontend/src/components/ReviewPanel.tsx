import React, { useState } from 'react';
import { Check, Copy, AlertTriangle, HelpCircle, CheckCircle2 } from 'lucide-react';
import type { ClientQuestion, RequirementItem } from '../types';

interface ReviewPanelProps {
  items: RequirementItem[];
  questions: ClientQuestion[];
  briefText: string;
  onChangeBrief: (text: string) => void;
}

type Tab = 'review' | 'brief' | 'questions';

export const ReviewPanel: React.FC<ReviewPanelProps> = ({
  items,
  questions,
  briefText,
  onChangeBrief,
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('review');
  const [copiedType, setCopiedType] = useState<'brief' | 'questions' | null>(null);

  const handleCopy = async (text: string, type: 'brief' | 'questions') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback if clipboard API is blocked
    }
  };

  const formattedQuestions = questions
    .map((q, idx) => `${idx + 1}. [${q.priority}] ${q.question}`)
    .join('\n');

  const statusBadge = (status: RequirementItem['status']) => {
    if (status === 'Confirmed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          <CheckCircle2 className="h-3 w-3" /> Confirmed
        </span>
      );
    }
    if (status === 'Unclear') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
          <AlertTriangle className="h-3 w-3" /> Unclear
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
        <HelpCircle className="h-3 w-3" /> Missing
      </span>
    );
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      {/* Tabs */}
      <div className="mb-4 flex gap-1 rounded-lg bg-slate-950 p-1">
        {(
          [
            { id: 'review', label: `Review (${items.length})` },
            { id: 'brief', label: 'Draft Brief' },
            { id: 'questions', label: `Questions (${questions.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-slate-800 text-slate-100'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Review Breakdown */}
      {activeTab === 'review' && (
        <div className="flex max-h-[340px] flex-col gap-2.5 overflow-y-auto pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-3"
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {item.category}
                </span>
                {statusBadge(item.status)}
              </div>
              <p className="text-sm text-slate-100">{item.label}</p>
              {item.sourceQuote && (
                <p className="mt-1.5 rounded border-l-2 border-slate-700 pl-2 text-xs italic text-slate-400">
                  “{item.sourceQuote}”
                </p>
              )}
              {item.reason && (
                <p className="mt-1 text-xs text-amber-300/90">
                  Why unclear: {item.reason}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Editable Draft Brief */}
      {activeTab === 'brief' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Edit freely — unresolved items stay marked as “To be confirmed”.
            </span>
            <button
              onClick={() => handleCopy(briefText, 'brief')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              {copiedType === 'brief' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy Brief
                </>
              )}
            </button>
          </div>
          <textarea
            value={briefText}
            onChange={(e) => onChangeBrief(e.target.value)}
            className="min-h-[260px] w-full resize-none rounded-lg border border-slate-700 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-200 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      )}

      {/* Tab 3: Client Questions */}
      {activeTab === 'questions' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Ready to paste into WhatsApp or email.
            </span>
            <button
              onClick={() => handleCopy(formattedQuestions, 'questions')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 hover:bg-slate-700"
            >
              {copiedType === 'questions' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copy All
                </>
              )}
            </button>
          </div>

          <ul className="flex flex-col gap-2">
            {questions.map((q, idx) => (
              <li
                key={q.id}
                className="flex items-start gap-2.5 rounded-lg border border-slate-800 bg-slate-950/70 p-3 text-sm text-slate-100"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[11px] font-semibold text-slate-300">
                  {idx + 1}
                </span>
                <div>
                  <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
                    {q.priority}
                  </span>
                  <span>{q.question}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};