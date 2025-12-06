/**
 * API-related types
 */

import type { Call, CallSummary, CallFilters } from './call'
import type { Agent } from './agent'
import type { Company } from './company'
import type { Project } from './project'
import type { User, Profile } from './user'

export interface IngestAudioRequest {
  audioFiles: File[]
}

export interface IngestAudioResult {
  transactionId: string
  callId: string
  fileName: string
  state: string
  sizeMB: number
}

export interface IngestAudioResponse {
  transactionId: string
  totalFiles: number
  successful: number
  failed: number
  results: IngestAudioResult[]
  errors: string[]
}

export interface AudioResponse {
  transactionId: string
  audio: string
  fileName?: string
  id?: string
}

export interface Notification {
  id: string
  transactionId: string
  callId: string
  message: string
}

export interface Team {
  id: string
  name: string
}

// API response types
export type CallsResponse = Call[]
export type CallSummaryResponse = CallSummary[]
export type CompaniesResponse = Company[]
export type ProjectsResponse = Project[]
export type TeamsResponse = Team[]
export type AgentsResponse = Agent[]
export interface UsersResponse {
  data: User[]
  meta: {
    count: number
  }
}
export type ProfilesResponse = Profile[]
export type NotificationsResponse = Notification[]

// Re-export all types
export type {
  Call,
  CallSummary,
  CallFilters,
  Agent,
  Company,
  Project,
  User,
  Profile,
}

