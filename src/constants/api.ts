/**
 * API endpoint constants
 */
export const API_ENDPOINTS = {
  // BFF endpoints (port 3002)
  CALLS: "/api/v1/calls",
  // Legacy endpoints - kept for backward compatibility
  // Note: These endpoints are not currently used in the MVP but may be needed for future features
  CALL_SUMMARY: "/CallSummary",
  PROFILES: "/Profiles",
  NOTIFICATIONS: "/Notifications",
  CONFIGURATIONS: "/Configurations",

  // BFF endpoints (primary)
  COMPANIES: "/api/v1/companies",
  PROJECTS: "/api/v1/projects",
  TEAMS: "/api/v1/teams",
  ROLES: "/api/v1/roles",
  USERS: "/api/v1/users",
  AGENTS: "/api/v1/agents",

  // Admin endpoints for write operations
  ADMIN_COMPANIES: "/api/v1/admin/companies",
  ADMIN_PROJECTS: "/api/v1/admin/projects",
  ADMIN_TEAMS: "/api/v1/admin/teams",
  ADMIN_AGENTS: "/api/v1/admin/agents",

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
