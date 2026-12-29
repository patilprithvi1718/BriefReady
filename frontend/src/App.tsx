import { useCallback, useEffect, useRef, useState } from 'react';
import { RequestViewer } from './components/RequestViewer';
import { ReviewPanel } from './components/ReviewPanel';
import { buildBriefFromAnalysis } from './utils/analyzeRequest';
import { fetchAnalysis } from './utils/api';
import type { BriefAnalysis } from './types';

const PRESETS = [
  {
    id: 'website',
    label: 'Website Request',
    text: 'Hey, build me a modern website quickly. I need it to look clean and simple, and let customers contact me.',
  },
  {
    id: 'app',
    label: 'Mobile App',
    text: 'Need a user-friendly mobile app ASAP with login and payment for 5 screens. Budget is $500. Make it look nice.',
  },
  {
    id: 'branding',
    label: 'Logo / Redesign',
    text: 'Can you redesign my store page soon? It should feel professional and affordable. Let people search products and message me on WhatsApp.',
  },
];

export function App() {
  const [originalText, setOriginalText] = useState(PRESETS[0].text);
  const [isEditingText, setIsEditingText] = useState(false);

  const [analysis, setAnalysis] = useState<BriefAnalysis>({ originalText: '', items: [], questions: [] });
  const [briefText, setBriefText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const clearResults = () => {
    latest.current += 1; // ignore answers that are still on the way
    setAnalysis({ originalText: '', items: [], questions: [] });
    setBriefText('');
    setLoading(false);
    setError('');
  };

  const load = useCallback((text: string) => {
    const id = ++latest.current;
    fetchAnalysis(text)
      .then((result) => {
        if (id !== latest.current) return;
        setAnalysis(result);
        setBriefText(buildBriefFromAnalysis(result));
      })
      .catch((err: Error) => {
        if (id === latest.current) setError(err.message);
      })
      .finally(() => {
        if (id === latest.current) setLoading(false);
      });
  }, []);

  useEffect(() => load(PRESETS[0].text), [load]);

  const runAnalysis = (text: string) => {
    clearResults();
    if (!text.trim()) return;
    setLoading(true);
    load(text);
  };

  const handleChangeText = (nextText: string) => {
    setOriginalText(nextText);
    clearResults();
  };

  const handleLoadPreset = (text: string) => {
    setIsEditingText(false);
    setOriginalText(text);
    runAnalysis(text);
  };

  const handleToggleEdit = () => {
    if (isEditingText) runAnalysis(originalText);
    setIsEditingText(!isEditingText);
  };

  const handleClear = () => {
    setIsEditingText(true);
    handleChangeText('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-100">
              BriefReady
            </h1>
            <p className="text-xs text-slate-400">
              Turn vague client requests into clear, quote-verified briefs without guessing.
            </p>
          </div>
          <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            Round 2 Build
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Try a sample:</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleLoadPreset(preset.text)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  originalText === preset.text
                    ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleClear}
            className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            Clear
          </button>
        </div>

        {loading && <p className="text-xs text-emerald-300">Analyzing with AI…</p>}
        {error && (
          <p className="text-xs text-rose-300">
            {error}{' '}
            <button onClick={() => runAnalysis(originalText)} className="underline">
              Retry
            </button>
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <RequestViewer
            originalText={originalText}
            items={analysis.items}
            onChangeText={handleChangeText}
            isEditing={isEditingText}
            onToggleEdit={handleToggleEdit}
          />
          <ReviewPanel
            items={analysis.items}
            questions={analysis.questions}
            briefText={briefText}
            onChangeBrief={setBriefText}
          />
        </div>
      </main>
    </div>
  );
}

export default App;