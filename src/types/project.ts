/**
 * Project-related types
 */

export type ProjectStatus = "Active" | "On hold" | "Archived";

export interface Project {
  id: string;
  name: string;
  status?: ProjectStatus;
  assignedAgents?: number;
  startDate?: string;
  endDate?: string | "TBD";
  progress?: number;
  companyId?: string;
}
