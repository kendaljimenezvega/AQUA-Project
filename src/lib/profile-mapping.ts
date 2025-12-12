/**
 * Profile ID to Role ID Mapping
 * Maps frontend profile IDs (from role picker) to backend role IDs
 * Based on JSON Server data structure
 */

import type { ProfileOption } from '@/features/intro/types'

/**
 * Mapping from frontend profile ID to backend role ID
 * Based on JSON Server Roles data:
 * - "1" = Entity Administrator (tenant-admin)
 * - "3" = Client side Stakeholder (viewer)
 * - "4" = Customer Support Supervisor (supervisor)
 * - "5" = Customer Support Agent (csa)
 * - "6" = Quality Control Analyst (qc)
 */
const PROFILE_TO_ROLE_ID_MAP: Record<string, string> = {
  'qc': '6',           // Quality Control Analyst
  'csa': '5',          // Customer Support Agent
  'supervisor': '4',   // Customer Support Supervisor
  'viewer': '3',       // Client side Stakeholder
  'tenant-admin': '1', // Entity Administrator
  'platform-admin': '1', // Platform Admin (uses Entity Administrator role for demo)
}

/**
 * Default user ID for demo purposes
 * Set to "2" to match Robert Ray (agent with calls in mock data)
 * This allows CSA role to see calls for testing US4
 */
const DEFAULT_USER_ID = '2'

/**
 * Get role ID from profile option
 * @param profile - Selected profile option
 * @returns Role ID string or undefined if profile not found
 */
export function getRoleIdFromProfile(profile: ProfileOption | null): string | undefined {
  if (!profile) {
    return undefined
  }
  return PROFILE_TO_ROLE_ID_MAP[profile.id]
}

/**
 * Get user ID for API requests
 * For CSA role, uses selected agent ID from profile store
 * For other roles, uses default user ID
 * @param selectedAgentId - Optional agent ID from profile store (for CSA role)
 * @returns User ID string
 */
export function getUserId(selectedAgentId?: string | null): string {
  // If agent ID is provided (for CSA role), use it
  if (selectedAgentId) {
    return selectedAgentId;
  }
  // Otherwise use default
  return DEFAULT_USER_ID;
}

/**
 * Get both user ID and role ID from profile
 * @param profile - Selected profile option
 * @param selectedAgentId - Optional agent ID from profile store (for CSA role)
 * @returns Object with userId and roleId, or undefined if profile not found
 */
export function getUserAndRoleIds(profile: ProfileOption | null, selectedAgentId?: string | null): { userId: string; roleId: string } | undefined {
  const roleId = getRoleIdFromProfile(profile)
  if (!roleId) {
    return undefined
  }
  return {
    userId: getUserId(selectedAgentId),
    roleId,
  }
}

