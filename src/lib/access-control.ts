/**
 * Access Control Utilities
 * Functions to check user permissions for management features
 */

import { useProfileStore } from '@/store/profileStore'
import type { ProfileOption } from '@/features/intro/types'

/**
 * Check if user can manage entities (Companies, Projects, Teams, Agents)
 * Tenant-admin (Entity Administrator) and platform-admin (Super Admin) can manage
 */
export function canManageEntities(): boolean {
  const selectedProfile = useProfileStore.getState().selectedProfile
  if (!selectedProfile) return false

  const allowedProfiles = new Set(['tenant-admin', 'platform-admin'])
  return allowedProfiles.has(selectedProfile.id)
}

/**
 * Get the current user's profile
 */
export function getCurrentProfile(): ProfileOption | null {
  return useProfileStore.getState().selectedProfile
}

/**
 * Check if user has a specific profile
 */
export function hasProfile(profileId: string): boolean {
  const selectedProfile = useProfileStore.getState().selectedProfile
  return selectedProfile?.id === profileId
}

/**
 * Map frontend profile ID to BFF role name
 * Used for API requests that require role names
 */
export function getRoleNameFromProfile(profile: ProfileOption | null): string | null {
  if (!profile) return null

  const profileToRoleMap: Record<string, string> = {
    'tenant-admin': 'Entity Administrator',
    'platform-admin': 'Super Admin',
    'supervisor': 'Customer Support Supervisor',
    'qc': 'Quality Control Analyst',
    'csa': 'Customer Support Agent',
    'viewer': 'Client side Stakeholder',
  }

  return profileToRoleMap[profile.id] || null
}



