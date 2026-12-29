import type { BriefAnalysis } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const cache = new Map<string, Promise<BriefAnalysis>>();

async function request(text: string): Promise<BriefAnalysis> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new Error('Cannot reach the backend. Is it running?');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error?.message || 'Analysis failed.');
  return data;
}

// Reuses answers for identical text so the Gemini quota is not wasted.
export function fetchAnalysis(text: string): Promise<BriefAnalysis> {
  let result = cache.get(text);
  if (!result) {
    result = request(text);
    cache.set(text, result);
    result.catch(() => cache.delete(text));
  }
  return result;
}
