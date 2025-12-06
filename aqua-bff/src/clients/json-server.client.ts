/**
 * Client for JSON Server
 * Handles all data endpoints: calls, companies, teams, projects, agents, roles, users, profiles, callSummary, configurations, notifications
 */

import axios, { AxiosInstance } from "axios";
import { createBaseClient, ClientConfig } from "./base.client";
import { getConfig } from "../config";
import type {
  CallsResponse,
  Call,
  CallFilters,
  CallSummaryResponse,
  CompaniesResponse,
  Company,
  ProjectsResponse,
  Project,
  TeamsResponse,
  Team,
  AgentsResponse,
  Agent,
  RolesResponse,
  Role,
  UsersResponse,
  User,
  ProfilesResponse,
  Profile,
  NotificationsResponse,
  Notification,
  ConfigurationsResponse,
  Configuration,
} from "../types/api.types";

export class JsonServerClient {
  private client: AxiosInstance;

  constructor(config?: Partial<ClientConfig>) {
    const appConfig = getConfig();
    const baseConfig: ClientConfig = {
      baseURL: config?.baseURL || appConfig.JSON_SERVER_URL,
      timeout: config?.timeout || appConfig.API_TIMEOUT,
      ...config,
    };

    this.client = createBaseClient(baseConfig);
  }

  /**
   * Build query string from filters object
   */
  private buildQueryString(params: Record<string, unknown>): string {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  }

  // ============================================================================
  // Calls
  // ============================================================================

  /**
   * Get calls with optional filters
   */
  async getCalls(filters?: CallFilters): Promise<CallsResponse> {
    try {
      const queryString = filters
        ? this.buildQueryString(filters as Record<string, unknown>)
        : "";
      const response = await this.client.get<CallsResponse>(
        `/Calls${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve calls: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single call by ID
   */
  async getCallById(id: string): Promise<Call> {
    try {
      const response = await this.client.get<Call>(`/Calls/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve call ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Create a new call
   */
  async createCall(call: Omit<Call, "id"> & { id?: string }): Promise<Call> {
    try {
      const response = await this.client.post<Call>("/Calls", call);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create call: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Patch/update a call by ID
   * Note: JSON Server supports PATCH if the resource exists
   */
  async patchCall(
    id: string,
    data: Partial<Call> & Record<string, unknown>
  ): Promise<Call> {
    try {
      const response = await this.client.patch<Call>(`/Calls/${id}`, data);
      return response.data;
    } catch (error: unknown) {
      const axiosError = error as { response?: { status?: number } };
      if (
        axiosError.response?.status === 404 ||
        axiosError.response?.status === 405
      ) {
        throw new Error("PATCH_NOT_SUPPORTED");
      }
      throw new Error(
        `Failed to update call ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Call Summary
  // ============================================================================

  /**
   * Get call summaries with optional filters
   */
  async getCallSummary(filters?: CallFilters): Promise<CallSummaryResponse> {
    try {
      const queryString = filters
        ? this.buildQueryString(filters as Record<string, unknown>)
        : "";
      const response = await this.client.get<CallSummaryResponse>(
        `/CallSummary${queryString}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve call summaries: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Companies
  // ============================================================================

  /**
   * Get all companies
   */
  async getCompanies(): Promise<CompaniesResponse> {
    try {
      const response = await this.client.get<CompaniesResponse>("/Companies");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve companies: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single company by ID
   */
  async getCompanyById(id: string): Promise<Company> {
    try {
      const response = await this.client.get<Company>(`/Companies/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Company with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to retrieve company ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to retrieve company ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Create a new company
   */
  async createCompany(company: Company): Promise<Company> {
    try {
      const response = await this.client.post<Company>("/Companies", company);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create company: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Update a company by ID
   */
  async updateCompany(id: string, company: Partial<Company>): Promise<Company> {
    try {
      const response = await this.client.patch<Company>(
        `/Companies/${id}`,
        company
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Company with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to update company ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to update company ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Delete a company by ID
   */
  async deleteCompany(id: string): Promise<void> {
    try {
      const response = await this.client.delete(`/Companies/${id}`);
      // JSON Server returns 200 or 204 on successful deletion
      if (response.status >= 200 && response.status < 300) {
        return;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Company with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        throw new Error(
          `Failed to delete company ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      throw new Error(
        `Failed to delete company ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Projects
  // ============================================================================

  /**
   * Get all projects
   */
  async getProjects(): Promise<ProjectsResponse> {
    try {
      const response = await this.client.get<ProjectsResponse>("/Projects");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve projects: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single project by ID
   */
  async getProjectById(id: string): Promise<Project> {
    try {
      const response = await this.client.get<Project>(`/Projects/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Project with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to retrieve project ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to retrieve project ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Create a new project
   */
  async createProject(project: Project): Promise<Project> {
    try {
      const response = await this.client.post<Project>("/Projects", project);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create project: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Update a project by ID
   */
  async updateProject(id: string, project: Partial<Project>): Promise<Project> {
    try {
      const response = await this.client.patch<Project>(
        `/Projects/${id}`,
        project
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Project with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to update project ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to update project ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Delete a project by ID
   */
  async deleteProject(id: string): Promise<void> {
    try {
      const response = await this.client.delete(`/Projects/${id}`);
      // JSON Server returns 200 or 204 on successful deletion
      if (response.status >= 200 && response.status < 300) {
        return;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Project with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        throw new Error(
          `Failed to delete project ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      throw new Error(
        `Failed to delete project ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Teams
  // ============================================================================

  /**
   * Get all teams
   */
  async getTeams(): Promise<TeamsResponse> {
    try {
      const response = await this.client.get<TeamsResponse>("/Teams");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve teams: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single team by ID
   */
  async getTeamById(id: string): Promise<Team> {
    try {
      const response = await this.client.get<Team>(`/Teams/${id}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Team with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to retrieve team ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to retrieve team ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Create a new team
   */
  async createTeam(team: Team): Promise<Team> {
    try {
      const response = await this.client.post<Team>("/Teams", team);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create team: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Update a team by ID
   */
  async updateTeam(id: string, team: Partial<Team>): Promise<Team> {
    try {
      const response = await this.client.patch<Team>(`/Teams/${id}`, team);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Team with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message =
          error.response?.data?.message || error.message || "Unknown error";
        throw new Error(
          `Failed to update team ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      throw new Error(
        `Failed to update team ${id}: ${errorMessage || "Unknown error"}`
      );
    }
  }

  /**
   * Delete a team by ID
   */
  async deleteTeam(id: string): Promise<void> {
    try {
      const response = await this.client.delete(`/Teams/${id}`);
      // JSON Server returns 200 or 204 on successful deletion
      if (response.status >= 200 && response.status < 300) {
        return;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Team with ID ${id} not found`);
        }
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        throw new Error(
          `Failed to delete team ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      throw new Error(
        `Failed to delete team ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Agents
  // ============================================================================

  /**
   * Get all agents
   */
  async getAgents(): Promise<AgentsResponse> {
    try {
      const response = await this.client.get<AgentsResponse>("/Agents");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve agents: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single agent by ID
   */
  async getAgentById(id: string): Promise<Agent> {
    try {
      const response = await this.client.get<Agent>(`/Agents/${id}`);
      return response.data;
    } catch (error) {
      // Handle 404 - agent not found
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 404) {
          throw new Error(`Agent with ID ${id} not found`);
        }
        // For other HTTP errors, try to extract meaningful message
        let message = "Unknown error";
        if (error.response?.data) {
          const data = error.response.data;
          // Try to get message from response data
          if (typeof data === "string") {
            message = data;
          } else if (data && typeof data === "object") {
            // Handle object response - try common error fields
            if (typeof data.message === "string") {
              message = data.message;
            } else if (typeof data.error === "string") {
              message = data.error;
            } else {
              // Last resort: stringify the object
              try {
                message = JSON.stringify(data);
              } catch {
                message = String(data);
              }
            }
          } else {
            message = String(data);
          }
        } else if (error.message) {
          message = error.message;
        }
        throw new Error(
          `Failed to retrieve agent ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      // For non-axios errors, preserve the original error message
      let errorMessage = "Unknown error";
      if (error instanceof Error) {
        errorMessage = error.message || String(error);
      } else if (error && typeof error === "object") {
        // Handle object errors - try to extract meaningful message
        try {
          if ("message" in error && typeof error.message === "string") {
            errorMessage = error.message;
          } else if ("error" in error && typeof error.error === "string") {
            errorMessage = error.error;
          } else {
            // Try to stringify the object
            errorMessage = JSON.stringify(error);
          }
        } catch {
          errorMessage = String(error);
        }
      } else if (error) {
        errorMessage = String(error);
      }
      throw new Error(`Failed to retrieve agent ${id}: ${errorMessage}`);
    }
  }

  /**
   * Create a new agent
   */
  async createAgent(agent: Agent): Promise<Agent> {
    try {
      const response = await this.client.post<Agent>("/Agents", agent);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create agent: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Update an agent by ID
   */
  async updateAgent(id: string, agent: Partial<Agent>): Promise<Agent> {
    try {
      const response = await this.client.patch<Agent>(`/Agents/${id}`, agent);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to update agent ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Delete an agent by ID
   */
  async deleteAgent(id: string): Promise<void> {
    try {
      const response = await this.client.delete(`/Agents/${id}`);
      // JSON Server returns 200 or 204 on successful deletion
      if (response.status >= 200 && response.status < 300) {
        return;
      }
    } catch (error) {
      // Handle 404 - agent not found
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new Error(`Agent with ID ${id} not found`);
        }
        // For other HTTP errors, include status and message
        const status = error.response?.status;
        const message = error.response?.data?.message || error.message;
        throw new Error(
          `Failed to delete agent ${id}: ${
            status ? `HTTP ${status} - ` : ""
          }${message}`
        );
      }
      throw new Error(
        `Failed to delete agent ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Roles
  // ============================================================================

  /**
   * Get all roles
   */
  async getRoles(): Promise<RolesResponse> {
    try {
      const response = await this.client.get<RolesResponse>("/Roles");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve roles: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single role by ID
   */
  async getRoleById(id: string): Promise<Role> {
    try {
      const response = await this.client.get<Role>(`/Roles/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve role ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Users
  // ============================================================================

  /**
   * Get all users
   */
  async getUsers(): Promise<UsersResponse> {
    try {
      const response = await this.client.get<UsersResponse>("/Users");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve users: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single user by ID
   */
  async getUserById(id: string): Promise<User> {
    try {
      const response = await this.client.get<User>(`/Users/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve user ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Profiles
  // ============================================================================

  /**
   * Get all profiles
   */
  async getProfiles(): Promise<ProfilesResponse> {
    try {
      const response = await this.client.get<ProfilesResponse>("/Profiles");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve profiles: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single profile by ID
   */
  async getProfileById(id: string): Promise<Profile> {
    try {
      const response = await this.client.get<Profile>(`/Profiles/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve profile ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Notifications
  // ============================================================================

  /**
   * Get all notifications
   */
  async getNotifications(): Promise<NotificationsResponse> {
    try {
      const response = await this.client.get<NotificationsResponse>(
        "/Notifications"
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve notifications: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single notification by ID
   */
  async getNotificationById(id: string): Promise<Notification> {
    try {
      const response = await this.client.get<Notification>(
        `/Notifications/${id}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve notification ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  // ============================================================================
  // Configurations
  // ============================================================================

  /**
   * Get all configurations
   */
  async getConfigurations(): Promise<ConfigurationsResponse> {
    try {
      const response = await this.client.get<ConfigurationsResponse>(
        "/Configurations"
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve configurations: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Get a single configuration by ID
   */
  async getConfigurationById(id: string): Promise<Configuration> {
    try {
      const response = await this.client.get<Configuration>(
        `/Configurations/${id}`
      );
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to retrieve configuration ${id}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

/**
 * Default instance using config from environment
 */
export const jsonServerClient = new JsonServerClient();
