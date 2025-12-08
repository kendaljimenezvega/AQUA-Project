/**
 * Call-related types matching the API contract
 */

export interface TranscriptionDiarization {
  turnIndex: number;
  speaker: "Customer" | "Agent";
  text: string;
  sentiment: "Positive" | "Negative" | "Neutral";
}

export interface Transcription {
  transcriptionText: string;
  diarization: TranscriptionDiarization[];
}

export interface ScoreCardEvidence {
  speaker: "Customer" | "Agent";
  turnIndex: number;
  quote: string;
}

export interface ScoreCardQuestion {
  id: number;
  text: string;
  score: number;
  maxPoint: number;
  evidences: ScoreCardEvidence[];
  justification: string;
  tag: string;
  result: "Pass" | "Fail";
}

export interface ScoreCardGroup {
  groupId: number;
  groupName: string;
  questions: ScoreCardQuestion[];
}

export interface ScoreCard {
  groups: ScoreCardGroup[];
}

export interface SentimentEvidence {
  turnIndex: number;
  quote: string;
  score: number;
  justification: string;
}

export interface SentimentAnalysis {
  speaker: "Customer" | "Agent";
  averageScore: number;
  trend: "improving" | "stable" | "declining";
  evidences: SentimentEvidence[];
}

export interface SentimentAnalysisData {
  sentiment: SentimentAnalysis[];
  summary: string;
}

export interface BaseCallDetail {
  name: string;
  value: string | null;
}

export interface Anomaly {
  flag: "Red" | "Yellow" | "Green";
  justification: string[];
}

export interface CallFlag {
  code: string;
  severity: "high" | "medium" | "low";
  description: string;
}

export interface Call {
  transactionId: string;
  callId: string;
  companyId: number;
  projectId: number;
  agentName: string;
  audio: string | null;
  audioName: string;
  audioSize: number;
  fileExtension: string;
  transcription: Transcription;
  processState: string;
  processDate: string;
  baseCallDetails: BaseCallDetail[];
  scoreCard: ScoreCard;
  sentimentAnalisys: SentimentAnalysisData;
  anomaly: Anomaly;
  flags?: CallFlag[]; // Flags with codes from BFF
  scores?: {
    aiScore: number;
    finalScore: number | null;
    confidence: number;
  };
  qcFeedback?: {
    summary: string | null;
    lastUpdatedBy: string | null;
    lastUpdatedAt: string | null;
  };
  id: string;
}

export interface CallSummary {
  transactionId: string;
  callId: string;
  companyId: number;
  projectId: number;
  audioName: string;
  processDate: string;
  agentName: string;
  scoreCard: number;
  Flagged: boolean;
  Issues: string[];
  id: string;
}

export interface CallFilters {
  fileExtension?: string;
  transactionId?: string;
  companyId?: number;
  projectId?: number;
  agentId?: string;
  callId?: string;
  date_from?: string;
  date_to?: string;
  flagged?: ("high" | "medium" | "low")[];
  page?: number;
  page_size?: number;
  sortBy?: "dateTime" | "score" | "flag" | "company" | "project" | "agent";
  sortOrder?: "asc" | "desc";
  includeCallCreationDate?: boolean;
  includeAIAnalysisDate?: boolean;
  includeManualReviewDate?: boolean;
  scoreMin?: number;
  scoreMax?: number;
  scoreType?: "final" | "ai";
  /** US27: Show only critical calls (Red flags OR score < 75%) */
  showCriticalOnly?: boolean;
}

// BFF Types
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
  email?: string;
}

export interface CallFlag {
  code: string;
  severity: "high" | "medium" | "low";
  description: string;
}

export interface CallListItem {
  id: string;
  callId: string;
  transactionId: string;
  dateTime: string;
  duration: number;
  company: CompanyReference | null;
  project: ProjectReference | null;
  agent: AgentReference | null;
  aiScore: number;
  finalScore: number | null;
  flags: CallFlag[];
  status: "queued" | "processing" | "done" | "failed";
}

export interface CallsListResponse {
  data: CallListItem[];
  meta: {
    count: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}
