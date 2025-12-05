/**
 * Admin Service
 * Handles CRUD operations for companies, teams, projects, and agents
 */

import { jsonServerClient } from '../clients/json-server.client';
import { clearCache } from './reference.service';
import { v4 as uuidv4 } from 'uuid';
import type { Company, Team, Project, Agent } from '../types/api.types';
import type {
  CreateCompanyInput,
  CreateTeamInput,
  CreateProjectInput,
  CreateAgentInput,
  UpdateCompanyInput,
  UpdateTeamInput,
  UpdateProjectInput,
  UpdateAgentInput,
  AgentFilters,
} from '../types/admin.types';
import { logger } from '../utils/logger';

/**
 * Custom error for conflict scenarios
 */
export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictError';
  }
}

class AdminService {
  // ============================================================================
  // Companies
  // ============================================================================

  async getCompanies(): Promise<Company[]> {
    return await jsonServerClient.getCompanies();
  }

  async createCompany(data: CreateCompanyInput): Promise<Company> {
    const company: Company = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createCompany(company);
    clearCache('companies'); // Invalidate cache
    return result;
  }

  async updateCompany(id: string, data: UpdateCompanyInput): Promise<Company> {
    const result = await jsonServerClient.updateCompany(id, data);
    clearCache('companies');
    return result;
  }

  async deleteCompany(id: string): Promise<void> {
    await jsonServerClient.deleteCompany(id);
    clearCache('companies');
  }

  // ============================================================================
  // Teams
  // ============================================================================

  async getTeams(): Promise<Team[]> {
    return await jsonServerClient.getTeams();
  }

  async createTeam(data: CreateTeamInput): Promise<Team> {
    const team: Team = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createTeam(team);
    clearCache('teams');
    return result;
  }

  async updateTeam(id: string, data: UpdateTeamInput): Promise<Team> {
    const result = await jsonServerClient.updateTeam(id, data);
    clearCache('teams');
    return result;
  }

  async deleteTeam(id: string): Promise<void> {
    await jsonServerClient.deleteTeam(id);
    clearCache('teams');
  }

  // ============================================================================
  // Projects
  // ============================================================================

  async getProjects(): Promise<Project[]> {
    return await jsonServerClient.getProjects();
  }

  async createProject(data: CreateProjectInput): Promise<Project> {
    const project: Project = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createProject(project);
    clearCache('projects');
    return result;
  }

  async updateProject(id: string, data: UpdateProjectInput): Promise<Project> {
    const result = await jsonServerClient.updateProject(id, data);
    clearCache('projects');
    return result;
  }

  async deleteProject(id: string): Promise<void> {
    await jsonServerClient.deleteProject(id);
    clearCache('projects');
  }

  // ============================================================================
  // Agents
  // ============================================================================

  async getAgents(filters?: AgentFilters): Promise<Agent[]> {
    let agents = await jsonServerClient.getAgents();

    if (filters?.companyId) {
      agents = agents.filter((a) => a.company === filters.companyId);
    }
    // Note: Team filtering would require team field on agent

    return agents;
  }

  async createAgent(data: CreateAgentInput): Promise<Agent> {
    const agent: Agent = {
      id: uuidv4(),
      firstname: data.firstname,
      lastname: data.lastname,
      email: data.email,
      phone: data.phone,
      role: data.role,
      company: data.company,
      project: data.project,
    };
    const result = await jsonServerClient.createAgent(agent);
    clearCache('agents');
    return result;
  }

  async updateAgent(id: string, data: UpdateAgentInput): Promise<Agent> {
    const result = await jsonServerClient.updateAgent(id, data);
    clearCache('agents');
    return result;
  }

  async deleteAgent(id: string): Promise<void> {
    // Check if agent has calls before deleting
    try {
      const summaries = await jsonServerClient.getCallSummary();
      const agent = await jsonServerClient.getAgentById(id);
      const agentFullName = `${agent.firstname} ${agent.lastname}`.trim();
      const agentCalls = summaries.filter((c) => c.agentName === agentFullName);

      if (agentCalls.length > 0) {
        throw new ConflictError(
          `Cannot delete agent: ${agentCalls.length} calls are associated`
        );
      }
    } catch (error) {
      if (error instanceof ConflictError) {
        throw error;
      }
      // If agent lookup fails, log warning but continue with deletion
      logger.warn({ err: error, agentId: id }, 'Failed to check agent calls before deletion');
    }

    await jsonServerClient.deleteAgent(id);
    clearCache('agents');
  }
}

export const adminService = new AdminService();





