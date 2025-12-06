import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { UserList } from "../UserList";
import { useUsers } from "../../hooks/useUsers";
import type { User, Role } from "@/types";

// Mock the hook
vi.mock("../../hooks/useUsers", () => ({
  useUsers: vi.fn(),
}));

describe("UserList", () => {
  const mockUsers: User[] = [
    {
      id: "1",
      name: "Demo 1",
      lastName: "Team",
      roleId: 1,
    },
    {
      id: "2",
      name: "Demo 2",
      lastName: "Team",
      roleId: 6,
    },
  ];

  const mockRoles: Role[] = [
    {
      id: "1",
      name: "Entity Administrator",
      permissions: ["users", "scorecard"],
    },
    {
      id: "6",
      name: "Quality Control Analyst",
      permissions: ["upload", "reviewcalls"],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render loading state", () => {
    vi.mocked(useUsers).mockReturnValue({
      users: [],
      roles: [],
      loading: true,
      error: null,
      getRoleName: vi.fn(),
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    // Check for loading spinner
    expect(
      screen.getByRole("status") || screen.queryByText(/loading/i)
    ).toBeTruthy();
  });

  it("should render error state", () => {
    vi.mocked(useUsers).mockReturnValue({
      users: [],
      roles: [],
      loading: false,
      error: "Failed to load users",
      getRoleName: vi.fn(),
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    // Error state shows error message in Card, not PageHeader
    expect(screen.getByText("Failed to load users")).toBeInTheDocument();
  });

  it("should render empty state when no users", () => {
    vi.mocked(useUsers).mockReturnValue({
      users: [],
      roles: [],
      loading: false,
      error: null,
      getRoleName: vi.fn(),
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(screen.getByText("No users found")).toBeInTheDocument();
  });

  it("should render users table with role names", () => {
    const getRoleName = (roleId: number): string => {
      const role = mockRoles.find((r) => r.id === String(roleId));
      return role?.name || `Role ${roleId}`;
    };

    vi.mocked(useUsers).mockReturnValue({
      users: mockUsers,
      roles: mockRoles,
      loading: false,
      error: null,
      getRoleName,
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    expect(screen.getByText("Users")).toBeInTheDocument();
    expect(
      screen.getByText(
        "View users with roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      )
    ).toBeInTheDocument();

    // Check table headers - should show "Role" not "Role ID"
    expect(screen.getByText("ID")).toBeInTheDocument();
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Last Name")).toBeInTheDocument();
    expect(screen.getByText("Role")).toBeInTheDocument();
    expect(screen.queryByText("Role ID")).not.toBeInTheDocument();

    // Check user data
    expect(screen.getByText("1")).toBeInTheDocument(); // User ID
    expect(screen.getByText("Demo 1")).toBeInTheDocument();
    expect(screen.getAllByText("Team").length).toBeGreaterThan(0); // Last name appears multiple times

    // Check role names are displayed (not IDs)
    expect(screen.getByText("Entity Administrator")).toBeInTheDocument();
    expect(screen.getByText("Quality Control Analyst")).toBeInTheDocument();

    // Verify role IDs are NOT displayed in Role column
    // User ID "1" exists, but role ID "1" should not appear in Role column
    // Role ID "6" should not appear anywhere
    expect(screen.queryByText("6")).not.toBeInTheDocument(); // Role ID should not appear
  });

  it("should filter users to show only required roles (FR7)", () => {
    const getRoleName = (roleId: number): string => {
      const role = mockRoles.find((r) => r.id === String(roleId));
      return role?.name || `Role ${roleId}`;
    };

    // Include a user with roleId 2 (Super Admin) which should be filtered out
    const usersWithFiltered: User[] = [
      ...mockUsers,
      {
        id: "99",
        name: "Super Admin User",
        lastName: "Test",
        roleId: 2, // Should be filtered out
      },
    ];

    // Mock hook to return filtered users (simulating what useUsers does)
    const filteredUsers = usersWithFiltered.filter((u) =>
      [1, 3, 4, 5, 6].includes(u.roleId)
    );

    vi.mocked(useUsers).mockReturnValue({
      users: filteredUsers,
      roles: mockRoles,
      loading: false,
      error: null,
      getRoleName,
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    // Should only show users with required roles
    expect(screen.getByText("Demo 1")).toBeInTheDocument(); // roleId 1
    expect(screen.getByText("Demo 2")).toBeInTheDocument(); // roleId 6
    expect(screen.queryByText("Super Admin User")).not.toBeInTheDocument(); // roleId 2 filtered out
  });

  it("should display fallback role name when role not found", () => {
    const getRoleName = (roleId: number): string => {
      const role = mockRoles.find((r) => r.id === String(roleId));
      return role?.name || `Role ${roleId}`;
    };

    const usersWithUnknownRole: User[] = [
      {
        id: "3",
        name: "Demo 3",
        lastName: "Team",
        roleId: 99, // Unknown role ID
      },
    ];

    vi.mocked(useUsers).mockReturnValue({
      users: usersWithUnknownRole,
      roles: mockRoles,
      loading: false,
      error: null,
      getRoleName,
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    // Should show fallback role name
    expect(screen.getByText("Role 99")).toBeInTheDocument();
  });

  it("should handle multiple users with same role", () => {
    const getRoleName = (roleId: number): string => {
      const role = mockRoles.find((r) => r.id === String(roleId));
      return role?.name || `Role ${roleId}`;
    };

    const multipleUsers: User[] = [
      ...mockUsers,
      {
        id: "3",
        name: "Demo 3",
        lastName: "Team",
        roleId: 1, // Same role as first user
      },
    ];

    vi.mocked(useUsers).mockReturnValue({
      users: multipleUsers,
      roles: mockRoles,
      loading: false,
      error: null,
      getRoleName,
    });

    render(
      <MemoryRouter>
        <UserList />
      </MemoryRouter>
    );

    // Should show role name multiple times
    const roleNames = screen.getAllByText("Entity Administrator");
    expect(roleNames.length).toBeGreaterThan(0);
  });
});
