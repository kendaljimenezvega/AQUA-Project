/**
 * Real API Client Example
 *
 * This is a template for creating a RealApiClient when integrating with the real backend.
 * Copy this file to real-api.client.ts and implement based on your real backend API.
 *
 * The RealApiClient should implement the same interface as JsonServerClient and MockApiClient
 * to allow seamless switching between mock and real APIs.
 */

import axios, { AxiosInstance } from "axios";
import { createBaseClient, ClientConfig } from "./base.client";
import { getConfig } from "../config";
import type {
  CallsResponse,
  Call,
  CallFilters,
  // ... other types
} from "../types/api.types";

export class RealApiClient {
  private client: AxiosInstance;

  constructor(config?: Partial<ClientConfig>) {
    const appConfig = getConfig();
    const baseConfig: ClientConfig = {
      baseURL: config?.baseURL || appConfig.REAL_API_BASE_URL,
      timeout: config?.timeout || appConfig.REAL_API_TIMEOUT || 30000,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        // Add authentication header if required
        ...(appConfig.REAL_API_AUTH_TOKEN && {
          Authorization: `Bearer ${appConfig.REAL_API_AUTH_TOKEN}`,
        }),
        ...config?.headers,
      },
      ...config,
    };

    this.client = createBaseClient(baseConfig);
  }

  /**
   * Build query string from filters object
   * Adapt to real backend query parameter format if different
   */
  private buildQueryString(params: Record<string, unknown>): string {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        // Handle different parameter names if needed
        // Example: mock uses 'companyId', real uses 'company_id'
        const realKey = this.mapParameterName(key);
        searchParams.append(realKey, String(value));
      }
    });

    return searchParams.toString();
  }

  /**
   * Map mock API parameter names to real API parameter names
   * Update this based on your real backend API
   */
  private mapParameterName(mockKey: string): string {
    const mapping: Record<string, string> = {
      // Add mappings if parameter names differ
      // Example: 'companyId' -> 'company_id'
    };
    return mapping[mockKey] || mockKey;
  }

  /**
   * Get calls list with filters
   * Adapt to real backend endpoint and response format
   */
  async getCalls(filters?: CallFilters): Promise<CallsResponse> {
    const params: Record<string, unknown> = {};

    if (filters) {
      // Map filters to real API format
      if (filters.company_id) params.companyId = filters.company_id;
      if (filters.project_id) params.projectId = filters.project_id;
      if (filters.agent_id) params.agentId = filters.agent_id;
      if (filters.date_from) params.dateFrom = filters.date_from;
      if (filters.date_to) params.dateTo = filters.date_to;
      if (filters.flagged) params.flagged = filters.flagged;
      if (filters.page) params.page = filters.page;
      if (filters.page_size) params.pageSize = filters.page_size;
      if (filters.sort_by) params.sortBy = filters.sort_by;
      if (filters.sort_order) params.sortOrder = filters.sort_order;
    }

    const queryString = this.buildQueryString(params);
    const url = `/api/v1/calls${queryString ? `?${queryString}` : ""}`;

    try {
      const response = await this.client.get<CallsResponse>(url);

      // Transform response if format differs from mock
      return this.transformCallsResponse(response.data);
    } catch (error) {
      throw this.handleError(error, "getCalls");
    }
  }

  /**
   * Get call details by ID
   */
  async getCallById(callId: string): Promise<Call> {
    try {
      const response = await this.client.get<{ data: Call }>(
        `/api/v1/calls/${callId}`
      );

      // Transform response if format differs
      return this.transformCall(response.data.data);
    } catch (error) {
      throw this.handleError(error, "getCallById");
    }
  }

  /**
   * Transform calls response from real API format to expected format
   * Update this based on your real backend response structure
   */
  private transformCallsResponse(response: unknown): CallsResponse {
    // If real API response format matches mock, return as-is
    // Otherwise, transform here
    return response as CallsResponse;
  }

  /**
   * Transform call from real API format to expected format
   * Update this based on your real backend response structure
   */
  private transformCall(call: unknown): Call {
    // If real API call format matches mock, return as-is
    // Otherwise, transform here
    return call as Call;
  }

  /**
   * Handle errors from real API
   * Adapt error handling to real API error format
   */
  private handleError(error: unknown, operation: string): Error {
    // Implement error handling based on real API error format
    if (axios.isAxiosError(error)) {
      // Transform real API errors to expected format
      return new Error(`Failed to ${operation}: ${error.message}`);
    }
    return error as Error;
  }

  // Implement all other methods from JsonServerClient/MockApiClient
  // - getCompanies()
  // - getProjects()
  // - getTeams()
  // - getAgents()
  // - getRoles()
  // - getUsers()
  // - getProfile()
  // - getStatistics()
  // - getStatisticsDrillthrough()
  // - uploadAudio()
  // - getUploadStatus()
  // - saveFeedback()
  // - overrideScore()
  // - createCompany()
  // - deleteCompany()
  // - createTeam()
  // - deleteTeam()
  // - createAgent()
  // - deleteAgent()
  // - createProject()
  // - deleteProject()
  // etc.
}
