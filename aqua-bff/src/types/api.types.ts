/**
 * TypeScript interfaces for all API responses
 * Based on Postman collection schemas and existing frontend types
 */

// ============================================================================
// Common Types
// ============================================================================

export interface BaseResponse {
  id?: string;
}

// ============================================================================
// Call Types
// ============================================================================

export interface TranscriptionDiarization {
  turnIndex: number;
  speaker: 'Customer' | 'Agent';
  text: string;
  sentiment: 'Positive' | 'Negative' | 'Neutral';
}

export interface Transcription {
  transcriptionText: string;
  diarization: TranscriptionDiarization[];
}

export interface ScoreCardEvidence {
  speaker: 'Customer' | 'Agent';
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
  result: 'Pass' | 'Fail';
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
  speaker: 'Customer' | 'Agent';
  averageScore: number;
  trend: 'improving' | 'stable' | 'declining';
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
  flag: 'Red' | 'Yellow' | 'Green';
  justification: string[];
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
  id: string;
  qcFeedback?: {
    summary: string;
    lastUpdatedBy: string;
    lastUpdatedAt: string;
  };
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
  callId?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  page_size?: number;
}

export type CallsResponse = Call[];
export type CallSummaryResponse = CallSummary[];

// ============================================================================
// Company Types
// ============================================================================

export interface Company {
  id: string;
  name: string;
}

export type CompaniesResponse = Company[];

// ============================================================================
// Project Types
// ============================================================================

export interface Project {
  id: string;
  name: string;
}

export type ProjectsResponse = Project[];

// ============================================================================
// Team Types
// ============================================================================

export interface Team {
  id: string;
  name: string;
}

export type TeamsResponse = Team[];

// ============================================================================
// Agent Types
// ============================================================================

export interface Agent {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  project: string[];
}

export type AgentsResponse = Agent[];

// ============================================================================
// User & Role Types
// ============================================================================

export interface User {
  id: string;
  name: string;
  lastName: string;
  roleId: number;
}

export interface Role {
  id: string;
  name: string;
  permissions: string[];
}

export interface Profile {
  id: string;
  idUser: number;
  user: User;
  role: Role;
}

export type UsersResponse = User[];
export type RolesResponse = Role[];
export type ProfilesResponse = Profile[];

// ============================================================================
// Notification Types
// ============================================================================

export interface Notification {
  id: string;
  transactionId: string;
  callId: string;
  message: string;
}

export type NotificationsResponse = Notification[];

// ============================================================================
// Configuration Types
// ============================================================================

export interface Configuration {
  id: string;
  [key: string]: unknown; // Allow additional properties
}

export type ConfigurationsResponse = Configuration[];

// ============================================================================
// Audio Ingestion Types (.NET Mock API)
// ============================================================================

export interface IngestAudioResult {
  transactionId: string;
  callId: string;
  fileName: string;
  state: string;
  sizeMB: number;
}

export interface IngestAudioResponse {
  transactionId: string;
  totalFiles: number;
  successful: number;
  failed: number;
  results: IngestAudioResult[];
  errors: string[];
}

export interface AudioResponse {
  transactionId: string;
  audio: string;
  fileName?: string;
  id?: string;
}

export interface AudioQueryParams {
  transactionId?: string;
}





