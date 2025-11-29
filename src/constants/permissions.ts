/**
 * Permission constants matching the API Roles schema
 */
export const PERMISSIONS = {
  USERS: 'users',
  SCORECARD: 'scorecard',
  TEAMS: 'teams',
  COMPANIES: 'companies',
  PROJECTS: 'projects',
  ROLES: 'roles',
  MONITOR: 'monitor',
  REPORTS: 'reports',
  EXPORT_INFO: 'exportinfo',
  REVIEW_CALLS: 'reviewcalls',
  COACHING_CALLS: 'coachingcalls',
  UPLOAD: 'upload',
  SCORE: 'score',
  NOTES: 'notes',
} as const

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS]

