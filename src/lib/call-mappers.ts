/**
 * Mappers for converting between BFF and Frontend data formats
 */

import type { CallListItem } from '@/types/call'

type FlagType = 'Good' | 'Warning' | 'Critical'
type SentimentType = 'Happy' | 'Sad' | 'Calm' | 'Grateful' | 'Upset'

export interface CallRecord {
  id: string // Keep for backward compatibility, but use callId for display/navigation
  callId: string // The actual call ID to use for display and navigation
  dateTime: string
  duration: number // Duration in seconds
  agent: string
  company: string // PRD FR3: Separate Company column
  project: string // PRD FR3: Separate Project column
  companyProject: string // Keep for backward compatibility
  aiScore: number | null
  flag: FlagType | null
  sentiment: SentimentType | null
  finalScore: number | null
  status: 'complete' | 'processing'
  hasAlert?: boolean
  hasEdit?: boolean
  hasCopy?: boolean
  hasAI?: boolean
  isOverridden?: boolean
  aiConfidence?: number
  overrideInfo?: {
    by: string
    date: string
    reason: string
    notes: string
  }
  /** US27: Critical call indicator - true if Red flags present OR score < 75% */
  isCritical?: boolean
}

/**
 * Map BFF CallListItem to frontend CallRecord format
 */
export function mapCallListItemToCallRecord(item: CallListItem): CallRecord {
  // Determine flag status from flags array (highest severity)
  const highestFlag = item.flags.length > 0
    ? item.flags.reduce((highest, flag) => {
        const severity = flag.severity === 'high' ? 3 : flag.severity === 'medium' ? 2 : 1
        const currentHighest = highest.severity === 'high' ? 3 : highest.severity === 'medium' ? 2 : 1
        return severity > currentHighest ? flag : highest
      })
    : null

  const flagType: FlagType | null = highestFlag
    ? (highestFlag.severity === 'high' ? 'Critical' : highestFlag.severity === 'medium' ? 'Warning' : 'Good')
    : null

  // Map status: 'done' -> 'complete', others -> 'processing'
  const status: 'complete' | 'processing' = item.status === 'done' ? 'complete' : 'processing'

  // PRD FR3: Keep Company and Project separate for distinct columns
  const company = item.company?.name || 'N/A'
  const project = item.project?.name || 'N/A'

  // Keep combined for backward compatibility
  const companyProject = item.company && item.project
    ? `${item.company.name} - ${item.project.name}`
    : item.company?.name || item.project?.name || 'N/A'

  // Check if score is overridden
  const isOverridden = item.finalScore !== null && item.finalScore !== item.aiScore

  // US27: Determine if call is critical (Red flags OR score < 75%)
  // Use finalScore if available, otherwise fall back to aiScore
  const effectiveScore = item.finalScore ?? item.aiScore ?? 100
  const isCritical = flagType === 'Critical' || effectiveScore < 75

  return {
    id: item.id, // Keep for backward compatibility
    callId: item.callId, // Use callId for display and navigation
    dateTime: item.dateTime,
    duration: item.duration, // Duration in seconds
    agent: item.agent?.name || 'Unknown',
    company, // PRD FR3: Separate Company column
    project, // PRD FR3: Separate Project column
    companyProject, // Keep for backward compatibility
    aiScore: item.aiScore,
    flag: flagType,
    sentiment: null, // Not in BFF response, may need separate call or calculation
    finalScore: item.finalScore,
    status,
    isOverridden,
    hasAI: true, // Assume AI analysis is available if we have a score
    hasCopy: true, // Can copy call details
    hasAlert: flagType === 'Critical', // Show alert for critical flags
    isCritical, // US27: Critical call indicator
  }
}

