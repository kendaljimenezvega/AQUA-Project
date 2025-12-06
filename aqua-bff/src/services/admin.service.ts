/**
 * Admin Service
 * Handles CRUD operations for companies, teams, projects, and agents
 */

import { jsonServerClient } from "../clients/json-server.client";
import { clearCache } from "./reference.service";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import type { Company, Team, Project, Agent } from "../types/api.types";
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
} from "../types/admin.types";
import { logger } from "../utils/logger";

/**
 * Custom error for conflict scenarios
 */
export class ConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}

class AdminService {
  // ============================================================================
  // Companies
  // ============================================================================

  async getCompanies(): Promise<Company[]> {
    return await jsonServerClient.getCompanies();
  }

  async getCompanyById(id: string): Promise<Company> {
    return await jsonServerClient.getCompanyById(id);
  }

  async createCompany(data: CreateCompanyInput): Promise<Company> {
    const company: Company = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createCompany(company);
    clearCache("companies"); // Invalidate cache
    return result;
  }

  async updateCompany(id: string, data: UpdateCompanyInput): Promise<Company> {
    const result = await jsonServerClient.updateCompany(id, data);
    clearCache("companies");
    return result;
  }

  async deleteCompany(id: string): Promise<void> {
    await jsonServerClient.deleteCompany(id);
    clearCache("companies");
  }

  // ============================================================================
  // Teams
  // ============================================================================

  async getTeams(): Promise<Team[]> {
    return await jsonServerClient.getTeams();
  }

  async getTeamById(id: string): Promise<Team> {
    return await jsonServerClient.getTeamById(id);
  }

  async createTeam(data: CreateTeamInput): Promise<Team> {
    const team: Team = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createTeam(team);
    clearCache("teams");
    return result;
  }

  async updateTeam(id: string, data: UpdateTeamInput): Promise<Team> {
    const result = await jsonServerClient.updateTeam(id, data);
    clearCache("teams");
    return result;
  }

  async deleteTeam(id: string): Promise<void> {
    await jsonServerClient.deleteTeam(id);
    clearCache("teams");
  }

  // ============================================================================
  // Projects
  // ============================================================================

  async getProjects(): Promise<Project[]> {
    return await jsonServerClient.getProjects();
  }

  async getProjectById(id: string): Promise<Project> {
    return await jsonServerClient.getProjectById(id);
  }

  async createProject(data: CreateProjectInput): Promise<Project> {
    const project: Project = {
      id: uuidv4(),
      name: data.name,
    };
    const result = await jsonServerClient.createProject(project);
    clearCache("projects");
    return result;
  }

  async updateProject(id: string, data: UpdateProjectInput): Promise<Project> {
    const result = await jsonServerClient.updateProject(id, data);
    clearCache("projects");
    return result;
  }

  async deleteProject(id: string): Promise<void> {
    await jsonServerClient.deleteProject(id);
    clearCache("projects");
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

  async getAgentById(id: string): Promise<Agent> {
    return await jsonServerClient.getAgentById(id);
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
    clearCache("agents");
    return result;
  }

  async updateAgent(id: string, data: UpdateAgentInput): Promise<Agent> {
    const result = await jsonServerClient.updateAgent(id, data);
    clearCache("agents");
    return result;
  }

  async deleteAgent(id: string): Promise<void> {
    // First, verify the agent exists
    let agent;
    try {
      agent = await jsonServerClient.getAgentById(id);
    } catch (error) {
      // If agent doesn't exist (error message contains "not found"), rethrow as-is
      if (error instanceof Error) {
        if (error.message.includes("not found")) {
          throw error;
        }
        // Log the error with full details for debugging
        logger.error(
          {
            err: error,
            agentId: id,
            errorMessage: error.message,
            errorName: error.name,
            errorStack: error.stack,
          },
          "Failed to retrieve agent for deletion"
        );
        // Re-throw the original error to preserve the error message
        throw error;
      }
      // For non-Error objects, wrap in Error
      logger.error(
        { err: error, agentId: id },
        "Failed to retrieve agent for deletion (non-Error object)"
      );
      // Try to extract meaningful error message
      let errorMessage = "Unknown error";
      if (error && typeof error === "object") {
        try {
          if ("message" in error && typeof error.message === "string") {
            errorMessage = error.message;
          } else if ("error" in error && typeof error.error === "string") {
            errorMessage = error.error;
          } else {
            errorMessage = JSON.stringify(error);
          }
        } catch {
          errorMessage = String(error);
        }
      } else {
        errorMessage = String(error);
      }
      throw new Error(`Failed to retrieve agent ${id}: ${errorMessage}`);
    }

    // Check if agent has calls before deleting
    try {
      const summaries = await jsonServerClient.getCallSummary();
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
      // If call summary check fails, log warning but continue with deletion
      logger.warn(
        { err: error, agentId: id },
        "Failed to check agent calls before deletion"
      );
    }

    // Delete the agent
    try {
      await jsonServerClient.deleteAgent(id);
      clearCache("agents");
    } catch (error) {
      logger.error(
        { err: error, agentId: id },
        "Failed to delete agent from JSON Server"
      );
      // Re-throw with a more descriptive message
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error(`Agent with ID ${id} not found`);
      }
      throw new Error(
        `Failed to delete agent ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

export const adminService = new AdminService();
