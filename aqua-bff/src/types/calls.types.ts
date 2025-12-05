/**
 * Call Details Types
 * Aggregated response type for call details view
 */

export interface CompanyReference {
  id: string;
  name: string;
}

export interface ProjectReference {
  id: string;
  name: string;
}

export interface AgentReference {
  id: string;
  name: string;
  email: string;
}

export interface ScoreSection {
  name: string;
  score: number;
  weight: number;
}

export interface CallScores {
  aiScore: number;
  finalScore: number | null;
  isOverridden: boolean;
  sections: ScoreSection[];
}

export interface CallFlag {
  code: string;
  severity: 'high' | 'medium' | 'low';
  description: string;
}

export interface DiarizedTranscript {
  speaker: 'Customer' | 'Agent';
  text: string;
  timestamp?: number;
  turnIndex?: number;
  sentiment?: 'Positive' | 'Negative' | 'Neutral';
}

export interface Transcripts {
  diarized: DiarizedTranscript[];
  raw: string;
}

export interface SentimentTimelinePoint {
  timestamp: number;
  score: number;
}

export interface CallSentiment {
  overall: number;
  timeline: SentimentTimelinePoint[];
}

export interface QcFeedback {
  summary: string | null;
  lastUpdatedBy: string | null;
  lastUpdatedAt: string | null;
}

export interface CallDetailsResponse {
  id: string;
  transactionId: string;
  callId: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  dateTime: string;
  duration: number;
  company: CompanyReference | null;
  project: ProjectReference | null;
  agent: AgentReference | null;
  summary: string;
  scores: CallScores;
  flags: CallFlag[];
  transcripts: Transcripts;
  sentiment: CallSentiment;
  qcFeedback: QcFeedback;
  audioUrl: string;
  scoreCard?: import('./api.types').ScoreCard; // Include scoreCard for override functionality
}





