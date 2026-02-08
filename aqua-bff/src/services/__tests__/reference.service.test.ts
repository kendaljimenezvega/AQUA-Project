/**
 * Tests for Reference Service
 */

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  vi,
  type MockedFunction,
} from "vitest";
import * as referenceService from "../reference.service";
import { jsonServerClient } from "../../clients/json-server.client";
import type {
  Company,
  Team,
  Project,
  Agent,
  Role,
} from "../../types/api.types";

// Mock the JSON Server client
vi.mock("../../clients/json-server.client", () => ({
  jsonServerClient: {
    getCompanies: vi.fn(),
    getTeams: vi.fn(),
    getProjects: vi.fn(),
    getAgents: vi.fn(),
    getRoles: vi.fn(),
  },
}));

const mockJsonServerClient = jsonServerClient as {
  getCompanies: MockedFunction<typeof jsonServerClient.getCompanies>;
  getTeams: MockedFunction<typeof jsonServerClient.getTeams>;
  getProjects: MockedFunction<typeof jsonServerClient.getProjects>;
  getAgents: MockedFunction<typeof jsonServerClient.getAgents>;
  getRoles: MockedFunction<typeof jsonServerClient.getRoles>;
};

describe("Reference Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Clear cache by waiting for TTL to expire or manually clearing
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("getCompanies", () => {
    const mockCompanies: Company[] = [
      { id: "1", name: "Company A" },
      { id: "2", name: "Company B" },
    ];

    it("should return companies from API on first call", async () => {
      mockJsonServerClient.getCompanies.mockResolvedValue(mockCompanies);

      const result = await referenceService.getCompanies();

      expect(result.data).toEqual(mockCompanies);
      expect(result.meta.count).toBe(2);
      expect(result.meta.cached).toBe(false);
      expect(mockJsonServerClient.getCompanies).toHaveBeenCalledTimes(1);
    });

    it("should return cached companies on second call within TTL", async () => {
      mockJsonServerClient.getCompanies.mockResolvedValue(mockCompanies);

      // First call
      await referenceService.getCompanies();
      vi.clearAllMocks();

      // Second call (should use cache)
      const result = await referenceService.getCompanies();

      expect(result.data).toEqual(mockCompanies);
      expect(result.meta.count).toBe(2);
      expect(result.meta.cached).toBe(true);
      expect(mockJsonServerClient.getCompanies).not.toHaveBeenCalled();
    });

    it("should refetch after cache expires", async () => {
      mockJsonServerClient.getCompanies.mockResolvedValue(mockCompanies);

      // First call
      await referenceService.getCompanies();
      vi.clearAllMocks();

      // Advance time past TTL (5 minutes)
      vi.advanceTimersByTime(5 * 60 * 1000 + 1000);

      // Second call (should refetch)
      const result = await referenceService.getCompanies();

      expect(result.data).toEqual(mockCompanies);
      expect(result.meta.cached).toBe(false);
      expect(mockJsonServerClient.getCompanies).toHaveBeenCalledTimes(1);
    });
  });

  describe("getTeams", () => {
    const mockTeams: Team[] = [
      { id: "1", name: "Team A" },
      { id: "2", name: "Team B" },
    ];

    it("should return teams from API", async () => {
      mockJsonServerClient.getTeams.mockResolvedValue(mockTeams);

      const result = await referenceService.getTeams();

      expect(result.data).toEqual(mockTeams);
      expect(result.meta.count).toBe(2);
      expect(result.meta.cached).toBe(false);
    });
  });

  describe("getProjects", () => {
    const mockProjects: Project[] = [
      { id: "1", name: "Project A" },
      { id: "2", name: "Project B" },
    ];

    it("should return projects from API", async () => {
      mockJsonServerClient.getProjects.mockResolvedValue(mockProjects);

      const result = await referenceService.getProjects();

      expect(result.data).toEqual(mockProjects);
      expect(result.meta.count).toBe(2);
      expect(result.meta.cached).toBe(false);
    });
  });

  describe("getAgents", () => {
    const mockAgents: Agent[] = [
      {
        id: "1",
        firstname: "John",
        lastname: "Doe",
        email: "redacted@example.com",
        phone: "000-000-0000",
        role: "Agent",
        company: "Company A",
        project: ["Project A"],
      },
    ];

    it("should return agents from API", async () => {
      mockJsonServerClient.getAgents.mockResolvedValue(mockAgents);

      const result = await referenceService.getAgents();

      expect(result.data).toEqual(mockAgents);
      expect(result.meta.count).toBe(1);
      expect(result.meta.cached).toBe(false);
    });
  });

  describe("getRoles", () => {
    const mockRoles: Role[] = [
      { id: "1", name: "Admin", permissions: ["read", "write"] },
      { id: "2", name: "User", permissions: ["read"] },
    ];

    it("should return roles from API", async () => {
      mockJsonServerClient.getRoles.mockResolvedValue(mockRoles);

      const result = await referenceService.getRoles();

      expect(result.data).toEqual(mockRoles);
      expect(result.meta.count).toBe(2);
      expect(result.meta.cached).toBe(false);
    });
  });
});
