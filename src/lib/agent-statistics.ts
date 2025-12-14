/**
 * Utility functions for calculating agent statistics from calls data
 * Used to replace hardcoded statistics with real API-calculated values
 */

import type { CallListItem } from '@/types/call'

export interface AgentFlags {
  good: number
  warning: number
  critical: number
}

/**
 * Calculate total number of calls from calls array
 * @param calls - Array of CallListItem objects
 * @returns Total count of calls
 */
export function calculateTotalCalls(calls: CallListItem[]): number {
  if (!calls || !Array.isArray(calls)) {
    return 0
  }
  return calls.length
}

/**
 * Calculate flags breakdown from calls array
 * Aggregates flags by severity: high -> Critical, medium -> Warning, low -> Good
 * @param calls - Array of CallListItem objects with flags
 * @returns Object with counts for good, warning, and critical flags
 */
export function calculateFlagsFromCalls(calls: CallListItem[]): AgentFlags {
  const flags: AgentFlags = {
    good: 0,
    warning: 0,
    critical: 0,
  }

  if (!calls || !Array.isArray(calls)) {
    return flags
  }

  for (const call of calls) {
    if (!call.flags || call.flags.length === 0) {
      // No flags means "good" (no issues)
      flags.good++
      continue
    }

    // Find highest severity flag for this call
    const highestFlag = call.flags.reduce((highest, flag) => {
      const severity = flag.severity === 'high' ? 3 : flag.severity === 'medium' ? 2 : 1
      const currentHighest = highest.severity === 'high' ? 3 : highest.severity === 'medium' ? 2 : 1
      return severity > currentHighest ? flag : highest
    })

    // Categorize by highest severity
    if (highestFlag.severity === 'high') {
      flags.critical++
    } else if (highestFlag.severity === 'medium') {
      flags.warning++
    } else {
      flags.good++
    }
  }

  return flags
}

/**
 * Calculate average score from calls array
 * Uses finalScore if available, otherwise falls back to aiScore
 * @param calls - Array of CallListItem objects with scores
 * @returns Average score (0-100) or 0 if no calls
 */
export function calculateAverageScore(calls: CallListItem[]): number {
  if (!calls || !Array.isArray(calls) || calls.length === 0) {
    return 0
  }

  const totalScore = calls.reduce((sum, call) => {
    // Use finalScore if available, otherwise aiScore
    const score = call.finalScore !== null ? call.finalScore : call.aiScore
    return sum + (score || 0)
  }, 0)

  return Math.round(totalScore / calls.length)
}







