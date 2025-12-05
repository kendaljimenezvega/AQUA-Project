/**
 * Application route paths
 */
export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/",
  ROLE_PICKER: "/",
  CALLS: "/calls",
  CALL_DETAIL: (id: string) => `/calls/${id}`,
  UPLOAD: "/upload",
  AGENTS: "/agents",
  CREATE_AGENT: "/agents/create",
  COMPANIES: "/companies",
  COMPANY_DETAIL: (id: string) => `/companies/${id}`,
  PROJECTS: "/projects",
  TEAMS: "/team",
  TEAM_MEMBER_DETAIL: (id: string) => `/team-member/${id}`,
  USERS: "/users",
  ROLES: "/roles",
  PROFILE: "/profile",
  ANALYTICS: "/analytics",
} as const;
