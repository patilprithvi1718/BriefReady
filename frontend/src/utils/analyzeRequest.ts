import type { BriefAnalysis, ClientQuestion, RequirementItem } from '../types';

const VAGUE_TERMS: {
  term: string;
  reason: string;
  question: string;
  priority: ClientQuestion['priority'];
}[] = [
  { term: 'modern', reason: 'Subjective style — needs reference sites or brand colors.', question: 'Can you share 2–3 reference sites that feel "modern" to you?', priority: 'Scope' },
  { term: 'simple', reason: 'Unclear scope — needs exact page count and feature limits.', question: 'Which exact pages/features are needed to keep it "simple"?', priority: 'Scope' },
  { term: 'clean', reason: 'Subjective visual style — needs layout examples.', question: 'Do you have brand colors or examples for a "clean" look?', priority: 'Scope' },
  { term: 'nice', reason: 'Vague quality descriptor — needs concrete examples.', question: 'What does a "nice" result look like to you (any references)?', priority: 'Scope' },
  { term: 'professional', reason: 'Subjective tone — needs style references.', question: 'Do you have a brand guide or examples of a "professional" look you like?', priority: 'Scope' },
  { term: 'user-friendly', reason: 'Broad UX goal — needs specific user flows.', question: 'Which specific user actions need to be easiest or fastest?', priority: 'Scope' },
  { term: 'quickly', reason: 'Undefined deadline — could mean days or weeks.', question: 'What is your exact target launch date instead of "quickly"?', priority: 'Timeline' },
  { term: 'fast', reason: 'Could mean delivery speed or site performance.', question: 'Do you mean a fast launch date (what date?) or fast page load speed?', priority: 'Timeline' },
  { term: 'asap', reason: 'Undefined urgency — needs a firm calendar date.', question: 'What specific date do you need this live by?', priority: 'Timeline' },
  { term: 'soon', reason: 'No measurable deadline specified.', question: 'Which exact week or date are you targeting for delivery?', priority: 'Timeline' },
  { term: 'urgent', reason: 'Needs a hard deadline and priority order.', question: 'What is the hard deadline, and what can wait for a v2?', priority: 'Timeline' },
  { term: 'cheap', reason: 'Undefined budget expectation.', question: 'What is your target budget range for this project?', priority: 'Blocker' },
  { term: 'affordable', reason: 'Undefined budget expectation.', question: 'What exact budget range are you comfortable with?', priority: 'Blocker' },
];

const FEATURE_PATTERNS: { pattern: RegExp; label: string }[] = [
  { pattern: /\b(contact|email|whatsapp|form|message)\b/i, label: 'Includes a customer contact feature' },
  { pattern: /\b(login|sign\s?up|auth|account|register)\b/i, label: 'Requires user authentication / accounts' },
  { pattern: /\b(pay|payment|checkout|stripe|razorpay|cart|e-?commerce|shop|store)\b/i, label: 'Includes payment or store functionality' },
  { pattern: /\b(dashboard|admin|panel)\b/i, label: 'Requires an admin dashboard or management panel' },
  { pattern: /\b(blog|article|news)\b/i, label: 'Includes a blog or articles section' },
  { pattern: /\b(book|booking|appointment|calendar|schedule)\b/i, label: 'Includes a booking or scheduling feature' },
  { pattern: /\b(mobile|app|ios|android|responsive)\b/i, label: 'Needs mobile app or responsive support' },
  { pattern: /\b(search|filter)\b/i, label: 'Includes search or filtering capability' },
];

export function analyzeRequest(text: string): BriefAnalysis {
  const trimmed = text.trim();
  if (!trimmed) {
    return { originalText: text, items: [], questions: [] };
  }

  const lower = text.toLowerCase();
  const items: RequirementItem[] = [];
  const questions: ClientQuestion[] = [];

  // 1. Flag vague words with exact quotes
  VAGUE_TERMS.forEach(({ term, reason, question, priority }, idx) => {
    const matchIndex = lower.indexOf(term);
    if (matchIndex !== -1) {
      const exactQuote = text.slice(matchIndex, matchIndex + term.length);
      items.push({
        id: `unclear-${idx}`,
        category: priority === 'Timeline' ? 'Dates' : priority === 'Blocker' ? 'Constraints' : 'Constraints',
        label: `Vague wording detected ("${exactQuote}")`,
        status: 'Unclear',
        sourceQuote: exactQuote,
        reason,
      });
      questions.push({ id: `q-vague-${idx}`, priority, question });
    }
  });

  // 2. Detect explicit features
  FEATURE_PATTERNS.forEach(({ pattern, label }, idx) => {
    const match = text.match(pattern);
    if (match && match.index !== undefined) {
      const quote = text.slice(match.index, match.index + match[0].length);
      items.push({
        id: `conf-feat-${idx}`,
        category: 'Features',
        label,
        status: 'Confirmed',
        sourceQuote: quote,
      });
    }
  });

  // 3. Detect explicit deadlines / numbers of pages / budget
  const pagesMatch = text.match(/\b(\d+)\s*(page|screen|section)s?\b/i);
  if (pagesMatch && pagesMatch.index !== undefined) {
    items.push({
      id: 'conf-pages',
      category: 'Deliverables',
      label: `Explicit scope size stated (${pagesMatch[0]})`,
      status: 'Confirmed',
      sourceQuote: pagesMatch[0],
    });
  } else {
    items.push({
      id: 'miss-pages',
      category: 'Deliverables',
      label: 'Total number of pages/screens not specified',
      status: 'Missing',
    });
    questions.push({
      id: 'q-pages',
      priority: 'Scope',
      question: 'How many pages or screens do you need in total?',
    });
  }

  const budgetMatch = text.match(/(\$|₹|rs\.?|inr|usd)\s?\d+[\d,.k]*|\b\d+[\d,.k]*\s?(inr|usd|dollars|rupees)\b/i);
  if (budgetMatch && budgetMatch.index !== undefined) {
    items.push({
      id: 'conf-budget',
      category: 'Constraints',
      label: `Budget mentioned (${budgetMatch[0]})`,
      status: 'Confirmed',
      sourceQuote: budgetMatch[0],
    });
  } else {
    items.push({
      id: 'miss-budget',
      category: 'Constraints',
      label: 'Budget or pricing constraint not mentioned',
      status: 'Missing',
    });
    questions.push({
      id: 'q-budget',
      priority: 'Blocker',
      question: 'Do you have a target budget range for this project?',
    });
  }

  if (!/\b(content|copy|logo|image|photo|asset|design|figma)s?\b/i.test(text)) {
    items.push({
      id: 'miss-content',
      category: 'Responsibilities',
      label: 'Content ownership (text, logo, images) not mentioned',
      status: 'Missing',
    });
    questions.push({
      id: 'q-content',
      priority: 'Content',
      question: 'Will you provide the text copy, logo, and photos, or should I source them?',
    });
  }

  if (!/\b(by|deadline|launch|due)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{1,2}[/-]\d{1,2})\b/i.test(text)) {
    items.push({
      id: 'miss-date',
      category: 'Dates',
      label: 'Exact target launch date not specified',
      status: 'Missing',
    });
    if (!questions.some((q) => q.priority === 'Timeline')) {
      questions.push({
        id: 'q-date',
        priority: 'Timeline',
        question: 'What is your exact target launch date or deadline?',
      });
    }
  }

  return { originalText: text, items, questions };
}

export function buildBriefFromAnalysis(analysis: BriefAnalysis): string {
  const confirmed = analysis.items.filter((i) => i.status === 'Confirmed');
  const unresolved = analysis.items.filter((i) => i.status !== 'Confirmed');

  const confirmedLines =
    confirmed.length > 0
      ? confirmed.map((i) => `- [x] ${i.label}${i.sourceQuote ? ` ("${i.sourceQuote}")` : ''}`).join('\n')
      : '- (None explicitly confirmed yet)';

  const unresolvedLines =
    unresolved.length > 0
      ? unresolved.map((i) => `- [ ] ${i.label}: To be confirmed`).join('\n')
      : '- (No unresolved items)';

  return `PROJECT BRIEF (DRAFT)
=====================
Confirmed Requirements:
${confirmedLines}

To Be Confirmed (Do Not Assume):
${unresolvedLines}`;
}