/**
 * API endpoint constants
 */
export const API_ENDPOINTS = {
  // BFF endpoints (port 3002)
  CALLS: "/api/v1/calls",
  CALL_SUMMARY: "/CallSummary", // TODO: Update to BFF endpoint when available
  COMPANIES: "/api/v1/companies",
  PROJECTS: "/api/v1/projects",
  TEAMS: "/api/v1/teams",
  ROLES: "/api/v1/roles",
  USERS: "/Users", // TODO: Update to BFF endpoint when available
  AGENTS: "/api/v1/agents",
  // Admin endpoints for write operations
  ADMIN_COMPANIES: "/api/v1/admin/companies",
  ADMIN_PROJECTS: "/api/v1/admin/projects",
  ADMIN_TEAMS: "/api/v1/admin/teams",
  ADMIN_AGENTS: "/api/v1/admin/agents",
  PROFILES: "/Profiles", // TODO: Update to BFF endpoint when available
  NOTIFICATIONS: "/Notifications", // TODO: Update to BFF endpoint when available
  CONFIGURATIONS: "/Configurations", // TODO: Update to BFF endpoint when available

  // BFF upload endpoints (port 3002)
  UPLOADS: "/api/v1/uploads",
  // BFF statistics endpoints (port 3002)
  STATISTICS: "/api/v1/statistics",
  STATISTICS_DRILLTHROUGH: "/api/v1/statistics/drillthrough",
  // BFF profile endpoint (port 3002)
  PROFILE: "/api/v1/profile",
  // .NET API endpoints (port 8080) - legacy, use UPLOADS for BFF
  INGEST_AUDIO: "/IngestAudio",
  AUDIOS: "/Audios",
} as const;
