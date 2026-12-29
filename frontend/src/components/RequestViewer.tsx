import React from 'react';
import type { RequirementItem } from '../types';

interface RequestViewerProps {
  originalText: string;
  items: RequirementItem[];
  onChangeText: (text: string) => void;
  isEditing: boolean;
  onToggleEdit: () => void;
}

export const RequestViewer: React.FC<RequestViewerProps> = ({
  originalText,
  items,
  onChangeText,
  isEditing,
  onToggleEdit,
}) => {
  // Build highlighted segments from verified exact quotes
  const renderHighlightedText = () => {
    const quotable = items.filter(
      (item) =>
        (item.status === 'Confirmed' || item.status === 'Unclear') &&
        item.sourceQuote &&
        originalText.includes(item.sourceQuote)
    );

    if (quotable.length === 0) return originalText;

    // Sort by index so we can walk through the string cleanly
    const matches = quotable
      .map((item) => ({
        item,
        start: originalText.indexOf(item.sourceQuote!),
        end: originalText.indexOf(item.sourceQuote!) + item.sourceQuote!.length,
      }))
      .sort((a, b) => a.start - b.start);

    const nodes: React.ReactNode[] = [];
    let cursor = 0;

    matches.forEach(({ item, start, end }) => {
      if (start < cursor) return; // Skip overlapping quotes
      if (start > cursor) {
        nodes.push(originalText.slice(cursor, start));
      }

      const isConfirmed = item.status === 'Confirmed';
      nodes.push(
        <mark
          key={item.id}
          title={
            isConfirmed
              ? `Confirmed (${item.category}): ${item.label}`
              : `Unclear: ${item.reason || 'Needs measurable definition'}`
          }
          className={`rounded px-1 py-0.5 cursor-help transition-colors ${
            isConfirmed
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
              : 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
          }`}
        >
          {originalText.slice(start, end)}
        </mark>
      );
      cursor = end;
    });

    if (cursor < originalText.length) {
      nodes.push(originalText.slice(cursor));
    }

    return nodes;
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-100">
          Original Client Request
        </h2>
        <button
          onClick={onToggleEdit}
          className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
        >
          {isEditing ? 'Done Editing' : 'Edit Text'}
        </button>
      </div>

      {isEditing ? (
        <textarea
          value={originalText}
          onChange={(e) => onChangeText(e.target.value)}
          placeholder="Paste a messy client email, WhatsApp message, or DM here..."
          className="min-h-[260px] w-full resize-none rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm leading-relaxed text-slate-100 focus:border-emerald-500 focus:outline-none"
        />
      ) : (
        <div className="min-h-[260px] whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-sm leading-relaxed text-slate-200">
          {renderHighlightedText()}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/40 border border-emerald-500" />
          Confirmed quote
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-amber-500/40 border border-amber-500" />
          Unclear / vague wording (hover for note)
        </span>
      </div>
    </section>
  );
};