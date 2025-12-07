import type { Company } from "@/types";

type CompanyStatus = "Active" | "On hold" | "Archived";

interface CompanyContact {
  name: string;
  role: string;
  phone?: string;
  email: string;
}

interface CompanyActivity {
  date: string;
  description: string;
}

interface RecentProject {
  name: string;
  status: CompanyStatus;
  progress: number;
}

export interface CompanyDetailData {
  id: string;
  name: string;
  address: string;
  timezone: string;
  status: CompanyStatus;
  activeProjects: number;
  assignedAgents: number;
  averageScore: number;
  contacts: CompanyContact[];
  activities: CompanyActivity[];
  recentProjects: RecentProject[];
}

/**
 * Adapts API Company type to CompanyDetailData interface
 * Uses sensible defaults for fields not available in the API
 */
export function adaptCompanyToDetailData(company: Company): CompanyDetailData {
  return {
    id: company.id,
    name: company.name,
    address: "", // Not available in API
    timezone: "", // Not available in API
    status: "Active", // Default status
    activeProjects: 0, // Can be calculated from projects list if available
    assignedAgents: 0, // Can be calculated from agents list if available
    averageScore: 0, // Can be calculated from related calls
    contacts: [], // Not available in API
    activities: [], // Not available in API
    recentProjects: [], // ProjectsTab will handle its own data
  };
}

