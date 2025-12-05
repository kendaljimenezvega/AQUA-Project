import { API_ENDPOINTS } from "@/constants/api";
import { getApiBaseUrl } from "@/lib/api-helpers";

/**
 * Get full endpoint URL
 */
export function getEndpoint(path: string): string {
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}${path}`;
}

/**
 * Endpoint URLs
 */
export const endpoints = {
  // JSON Server endpoints
  calls: () => getEndpoint(API_ENDPOINTS.CALLS),
  callSummary: () => getEndpoint(API_ENDPOINTS.CALL_SUMMARY),
  companies: () => getEndpoint(API_ENDPOINTS.COMPANIES),
  projects: () => getEndpoint(API_ENDPOINTS.PROJECTS),
  teams: () => getEndpoint(API_ENDPOINTS.TEAMS),
  roles: () => getEndpoint(API_ENDPOINTS.ROLES),
  users: () => getEndpoint(API_ENDPOINTS.USERS),
  agents: () => getEndpoint(API_ENDPOINTS.AGENTS),
  profiles: () => getEndpoint(API_ENDPOINTS.PROFILES),
  notifications: () => getEndpoint(API_ENDPOINTS.NOTIFICATIONS),
  configurations: () => getEndpoint(API_ENDPOINTS.CONFIGURATIONS),

  // BFF upload endpoints
  uploads: () => getEndpoint(API_ENDPOINTS.UPLOADS),
  // BFF statistics endpoints
  statistics: () => getEndpoint(API_ENDPOINTS.STATISTICS),
  statisticsDrillthrough: () =>
    getEndpoint(API_ENDPOINTS.STATISTICS_DRILLTHROUGH),
  // BFF profile endpoint
  profile: () => getEndpoint(API_ENDPOINTS.PROFILE),
  // .NET API endpoints (legacy)
  ingestAudio: () => getEndpoint(API_ENDPOINTS.INGEST_AUDIO),
  audios: () => getEndpoint(API_ENDPOINTS.AUDIOS),
  // Admin endpoints for write operations
  adminCompanies: () => getEndpoint(API_ENDPOINTS.ADMIN_COMPANIES),
  adminProjects: () => getEndpoint(API_ENDPOINTS.ADMIN_PROJECTS),
  adminTeams: () => getEndpoint(API_ENDPOINTS.ADMIN_TEAMS),
  adminAgents: () => getEndpoint(API_ENDPOINTS.ADMIN_AGENTS),
} as const;
