/**
 * API endpoint constants
 */
export const API_ENDPOINTS = {
  // JSON Server endpoints (port 3000)
  CALLS: '/Calls',
  CALL_SUMMARY: '/CallSummary',
  COMPANIES: '/Companies',
  PROJECTS: '/Projects',
  TEAMS: '/Teams',
  ROLES: '/Roles',
  USERS: '/Users',
  AGENTS: '/Agents',
  PROFILES: '/Profiles',
  NOTIFICATIONS: '/Notifications',
  CONFIGURATIONS: '/Configurations',
  
  // .NET API endpoints (port 8080)
  INGEST_AUDIO: '/IngestAudio',
  AUDIOS: '/Audios',
} as const

