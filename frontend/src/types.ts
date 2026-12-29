export type RequirementStatus = 'Confirmed' | 'Unclear' | 'Missing';

export interface RequirementItem {
  id: string;
  category: 'Deliverables' | 'Features' | 'Constraints' | 'Dates' | 'Responsibilities';
  label: string;
  status: RequirementStatus;
  sourceQuote?: string; // Required for Confirmed & Unclear
  reason?: string;      // Why it's flagged as Unclear
}

export interface ClientQuestion {
  id: string;
  priority: 'Blocker' | 'Timeline' | 'Scope' | 'Content';
  question: string;
}

export interface BriefAnalysis {
  originalText: string;
  items: RequirementItem[];
  questions: ClientQuestion[];
}