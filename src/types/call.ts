/**
 * Call-related types matching the API contract
 */

export interface TranscriptionDiarization {
  turnIndex: number
  speaker: 'Customer' | 'Agent'
  text: string
  sentiment: 'Positive' | 'Negative' | 'Neutral'
}

export interface Transcription {
  transcriptionText: string
  diarization: TranscriptionDiarization[]
}

export interface ScoreCardEvidence {
  speaker: 'Customer' | 'Agent'
  turnIndex: number
  quote: string
}

export interface ScoreCardQuestion {
  id: number
  text: string
  score: number
  maxPoint: number
  evidences: ScoreCardEvidence[]
  justification: string
  tag: string
  result: 'Pass' | 'Fail'
}

export interface ScoreCardGroup {
  groupId: number
  groupName: string
  questions: ScoreCardQuestion[]
}

export interface ScoreCard {
  groups: ScoreCardGroup[]
}

export interface SentimentEvidence {
  turnIndex: number
  quote: string
  score: number
  justification: string
}

export interface SentimentAnalysis {
  speaker: 'Customer' | 'Agent'
  averageScore: number
  trend: 'improving' | 'stable' | 'declining'
  evidences: SentimentEvidence[]
}

export interface SentimentAnalysisData {
  sentiment: SentimentAnalysis[]
  summary: string
}

export interface BaseCallDetail {
  name: string
  value: string | null
}

export interface Anomaly {
  flag: 'Red' | 'Yellow' | 'Green'
  justification: string[]
}

export interface Call {
  transactionId: string
  callId: string
  companyId: number
  projectId: number
  agentName: string
  audio: string | null
  audioName: string
  audioSize: number
  fileExtension: string
  transcription: Transcription
  processState: string
  processDate: string
  baseCallDetails: BaseCallDetail[]
  scoreCard: ScoreCard
  sentimentAnalisys: SentimentAnalysisData
  anomaly: Anomaly
  id: string
}

export interface CallSummary {
  transactionId: string
  callId: string
  companyId: number
  projectId: number
  audioName: string
  processDate: string
  agentName: string
  scoreCard: number
  Flagged: boolean
  Issues: string[]
  id: string
}

export interface CallFilters {
  fileExtension?: string
  transactionId?: string
  companyId?: number
  projectId?: number
  callId?: string
  date_from?: string
  date_to?: string
  page?: number
  page_size?: number
}

