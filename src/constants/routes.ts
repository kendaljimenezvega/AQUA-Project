/**
 * Application route paths
 */
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/',
  INTRO: '/intro',
  CALLS: '/calls',
  CALL_DETAIL: (id: string) => `/calls/${id}`,
  UPLOAD: '/upload',
  AGENTS: '/agents',
  CREATE_AGENT: '/agents/create',
  COMPANIES: '/companies',
  PROJECTS: '/projects',
  TEAMS: '/teams',
  USERS: '/users',
  PROFILE: '/profile',
} as const

