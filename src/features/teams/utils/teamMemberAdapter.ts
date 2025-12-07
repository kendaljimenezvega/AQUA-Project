import type { Agent } from "@/types";

export interface TeamMemberDetail {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  timezone: string;
  supervisor: string;
  teamLead: string;
  companies: string[];
  projects: string[];
  flags: {
    good: number;
    warning: number;
    critical: number;
  };
  score: number;
}

/**
 * Adapts API Agent type to TeamMemberDetail interface
 * Maps available fields and uses defaults for missing data
 */
export function adaptAgentToTeamMemberDetail(agent: Agent): TeamMemberDetail {
  // Combine firstname and lastname for name
  const name = `${agent.firstname || ""} ${agent.lastname || ""}`.trim() || "Unknown";

  // Convert company string to array
  const companies = agent.company ? [agent.company] : [];

  // Use project array only when it's a valid array, otherwise fallback
  const projects = Array.isArray(agent.project) ? agent.project : [];

  // Derive location from timezone or use empty string
  const location = agent.timezoneDisplay || agent.timezone || "";

  // Use timezone or timezoneDisplay
  const timezone = agent.timezoneDisplay || agent.timezone || "";

  return {
    id: agent.id,
    name,
    role: agent.role || "",
    email: agent.email || "",
    phone: agent.phone || "",
    location,
    timezone,
    supervisor: "", // Not available in API
    teamLead: "", // Not available in API
    companies,
    projects,
    flags: {
      good: 0, // Can be calculated from related calls
      warning: 0, // Can be calculated from related calls
      critical: 0, // Can be calculated from related calls
    },
    score: agent.score || 0,
  };
}

