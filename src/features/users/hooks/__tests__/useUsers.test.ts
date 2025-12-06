import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useUsers } from "../useUsers";
import { getUsers } from "@/api/users";
import { getRoles } from "@/api/roles";
import type { User, Role } from "@/types";

// Mock the API functions
vi.mock("@/api/users", () => ({
  getUsers: vi.fn(),
}));

vi.mock("@/api/roles", () => ({
  getRoles: vi.fn(),
}));

vi.mock("@/api/client", () => ({
  handleApiError: (err: unknown) => ({
    message: err instanceof Error ? err.message : "Unknown error",
  }),
}));

describe("useUsers", () => {
  const mockAllUsers: User[] = [
    { id: "1", name: "Admin User", lastName: "Test", roleId: 1 }, // Entity Administrator
    { id: "2", name: "Viewer User", lastName: "Test", roleId: 3 }, // Client side Stakeholder
    { id: "3", name: "Supervisor User", lastName: "Test", roleId: 4 }, // Customer Support Supervisor
    { id: "4", name: "Agent User", lastName: "Test", roleId: 5 }, // Customer Support Agent
    { id: "5", name: "QC User", lastName: "Test", roleId: 6 }, // Quality Control Analyst
    { id: "6", name: "Other User", lastName: "Test", roleId: 2 }, // Super Admin (should be filtered out)
  ];

  const mockRoles: Role[] = [
    { id: "1", name: "Entity Administrator", permissions: [] },
    { id: "2", name: "Super Admin", permissions: [] },
    { id: "3", name: "Client side Stakeholder", permissions: [] },
    { id: "4", name: "Customer Support Supervisor", permissions: [] },
    { id: "5", name: "Customer Support Agent", permissions: [] },
    { id: "6", name: "Quality Control Analyst", permissions: [] },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should filter users to show only required roles", async () => {
    vi.mocked(getUsers).mockResolvedValue(mockAllUsers);
    vi.mocked(getRoles).mockResolvedValue({
      data: mockRoles,
      meta: { count: mockRoles.length },
    });

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Should only return users with role IDs: 1, 3, 4, 5, 6
    expect(result.current.users).toHaveLength(5);
    expect(result.current.users.map((u) => u.roleId)).toEqual([1, 3, 4, 5, 6]);
    expect(result.current.users.find((u) => u.roleId === 2)).toBeUndefined();
  });

  it("should return empty array when no users match required roles", async () => {
    const usersWithOtherRoles: User[] = [
      { id: "1", name: "Other User", lastName: "Test", roleId: 2 }, // Super Admin
    ];
    vi.mocked(getUsers).mockResolvedValue(usersWithOtherRoles);
    vi.mocked(getRoles).mockResolvedValue({
      data: mockRoles,
      meta: { count: mockRoles.length },
    });

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.users).toHaveLength(0);
  });

  it("should handle error state", async () => {
    vi.mocked(getUsers).mockRejectedValue(new Error("API Error"));
    vi.mocked(getRoles).mockResolvedValue({
      data: mockRoles,
      meta: { count: mockRoles.length },
    });

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("API Error");
    expect(result.current.users).toHaveLength(0);
  });

  it("should correctly map role names", async () => {
    vi.mocked(getUsers).mockResolvedValue([
      { id: "1", name: "Test User", lastName: "Test", roleId: 6 },
    ]);
    vi.mocked(getRoles).mockResolvedValue({
      data: mockRoles,
      meta: { count: mockRoles.length },
    });

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const roleName = result.current.getRoleName(6);
    expect(roleName).toBe("Quality Control Analyst");
  });

  it("should return fallback role name when role not found", async () => {
    vi.mocked(getUsers).mockResolvedValue([
      { id: "1", name: "Test User", lastName: "Test", roleId: 99 },
    ]);
    vi.mocked(getRoles).mockResolvedValue({
      data: mockRoles,
      meta: { count: mockRoles.length },
    });

    const { result } = renderHook(() => useUsers());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const roleName = result.current.getRoleName(99);
    expect(roleName).toBe("Role 99");
  });
});
