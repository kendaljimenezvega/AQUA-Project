/**
 * Agent-related types
 */

export type AgentTrend = "up" | "down" | "neutral";

export interface Agent {
  id: string;
  firstname: string;
  lastname: string;
  email: string;
  phone: string;
  role: string;
  company: string;
  project: string[];
  timezone?: string;
  timezoneDisplay?: string;
  score?: number;
  assignments?: number;
  trend?: AgentTrend;
}
