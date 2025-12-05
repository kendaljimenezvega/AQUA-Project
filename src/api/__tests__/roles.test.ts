import { describe, it, expect, vi, beforeEach } from "vitest";
import { getRoles } from "../roles";
import { apiClient } from "../client";
import type { RolesResponse } from "../roles";

// Mock the API client
vi.mock("../client", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

// Mock endpoints
vi.mock("../endpoints", () => ({
  endpoints: {
    roles: () => "/api/v1/roles",
  },
}));

describe("roles API", () => {
  const mockRolesResponse: RolesResponse = {
    data: [
      {
        id: "1",
        name: "Entity Administrator",
        permissions: ["users", "scorecard"],
      },
      {
        id: "6",
        name: "Quality Control Analyst",
        permissions: ["upload", "reviewcalls", "score"],
      },
    ],
    meta: {
      count: 2,
      cached: false,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should fetch roles successfully", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: mockRolesResponse,
    } as { data: RolesResponse });

    const result = await getRoles();

    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/roles");
    expect(result).toEqual(mockRolesResponse);
    expect(result.data).toHaveLength(2);
  });

  it("should handle API errors", async () => {
    const mockError = new Error("Network error");
    vi.mocked(apiClient.get).mockRejectedValue(mockError);

    await expect(getRoles()).rejects.toThrow("Network error");
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/roles");
  });

  it("should return roles with metadata", async () => {
    vi.mocked(apiClient.get).mockResolvedValue({
      data: mockRolesResponse,
    } as { data: RolesResponse });

    const result = await getRoles();

    expect(result.meta).toBeDefined();
    expect(result.meta.count).toBe(2);
    expect(result.data).toBeDefined();
    expect(Array.isArray(result.data)).toBe(true);
  });
});

