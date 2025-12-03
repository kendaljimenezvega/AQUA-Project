/**
 * Available role options for agents
 */
export const AGENT_ROLES = [
  "Customer Support Agent",
  "Team Lead",
  "Shift Lead",
  "Supervisor",
  "Manager",
] as const

export type AgentRole = typeof AGENT_ROLES[number]





