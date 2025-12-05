/**
 * Admin Types
 * Type definitions for admin endpoints
 */

export interface CreateCompanyInput {
  name: string;
}

export interface CreateTeamInput {
  name: string;
}

export interface CreateProjectInput {
  name: string;
}

export interface CreateAgentInput {
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  project: string[];
}

export interface AgentFilters {
  teamId?: string;
  companyId?: string;
}

export interface UpdateCompanyInput {
  name?: string;
}

export interface UpdateTeamInput {
  name?: string;
}

export interface UpdateProjectInput {
  name?: string;
}

export interface UpdateAgentInput {
  firstname?: string;
  lastname?: string;
  email?: string;
  phone?: string;
  role?: string;
  company?: string;
  project?: string[];
}





