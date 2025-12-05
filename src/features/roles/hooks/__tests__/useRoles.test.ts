import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useRoles } from "../useRoles";
import { getRoles } from "@/api/roles";
import { handleApiError } from "@/api/client";

// Mock the API functions
vi.mock("@/api/roles", () => ({
  getRoles: vi.fn(),
}));

vi.mock("@/api/client", () => ({
  handleApiError: vi.fn(),
}));

describe("useRoles", () => {
  const mockRolesResponse = {
    data: [
      {
        id: "1",
        name: "Entity Administrator",
        permissions: ["users", "scorecard"],
      },
      {
        id: "2",
        name: "Super Admin",
        permissions: ["teams", "companies", "projects", "roles"],
      },
      {
        id: "3",
        name: "Client side Stakeholder",
        permissions: ["monitor", "reports"],
      },
      {
        id: "4",
        name: "Customer Support Supervisor",
        permissions: ["monitor", "reports", "exportinfo"],
      },
      {
        id: "5",
        name: "Customer Support Agent",
        permissions: ["reviewcalls", "coachingcalls"],
      },
      {
        id: "6",
        name: "Quality Control Analyst",
        permissions: ["upload", "reviewcalls", "score", "notes", "coachingcalls"],
      },
    ],
    meta: {
      count: 6,
      cached: false,
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should fetch roles and filter to required roles only", async () => {
    vi.mocked(getRoles).mockResolvedValue(mockRolesResponse);

    const { result } = renderHook(() => useRoles());

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.roles).toEqual([]);
    expect(result.current.error).toBe(null);

    // Wait for data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Should only include required roles (1, 3, 4, 5, 6) - not Super Admin (2)
    expect(result.current.roles).toHaveLength(5);
    expect(result.current.roles.map((r) => r.id)).toEqual(["1", "3", "4", "5", "6"]);
    expect(result.current.error).toBe(null);
  });

  it("should handle loading state correctly", async () => {
    vi.mocked(getRoles).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve(mockRolesResponse), 100))
    );

    const { result } = renderHook(() => useRoles());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it("should handle API errors", async () => {
    const mockError = new Error("Network error");
    vi.mocked(getRoles).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: "Unable to connect to server",
    });

    const { result } = renderHook(() => useRoles());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Unable to connect to server");
    expect(result.current.roles).toEqual([]);
  });

  it("should filter out Super Admin role (id '2')", async () => {
    vi.mocked(getRoles).mockResolvedValue(mockRolesResponse);

    const { result } = renderHook(() => useRoles());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify Super Admin is not included
    const superAdmin = result.current.roles.find((r) => r.id === "2");
    expect(superAdmin).toBeUndefined();

    // Verify all required roles are included
    const requiredIds = ["1", "3", "4", "5", "6"];
    requiredIds.forEach((id) => {
      const role = result.current.roles.find((r) => r.id === id);
      expect(role).toBeDefined();
    });
  });

  it("should handle empty roles response", async () => {
    vi.mocked(getRoles).mockResolvedValue({
      data: [],
      meta: { count: 0, cached: false },
    });

    const { result } = renderHook(() => useRoles());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.roles).toEqual([]);
    expect(result.current.error).toBe(null);
  });
});

