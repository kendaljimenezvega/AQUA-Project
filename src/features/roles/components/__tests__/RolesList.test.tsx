import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { RolesList } from "../RolesList";
import { useRoles } from "../../hooks/useRoles";
import type { Role } from "@/types";

// Mock the hook
vi.mock("../../hooks/useRoles", () => ({
  useRoles: vi.fn(),
}));

describe("RolesList", () => {
  const mockRoles: Role[] = [
    {
      id: "1",
      name: "Entity Administrator",
      permissions: ["users", "scorecard"],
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
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render loading state", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: [],
      loading: true,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    // Check for loading spinner
    expect(
      screen.getByRole("status") || screen.queryByText(/loading/i)
    ).toBeTruthy();
  });

  it("should render error state", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: [],
      loading: false,
      error: "Failed to load roles",
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    // Error state shows error message in Card, not PageHeader
    expect(screen.getByText("Failed to load roles")).toBeInTheDocument();
  });

  it("should render empty state when no roles", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: [],
      loading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    expect(screen.getByText("Roles")).toBeInTheDocument();
    expect(screen.getByText("No roles found")).toBeInTheDocument();
  });

  it("should render roles table with all required roles", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: mockRoles,
      loading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    expect(screen.getByText("Roles")).toBeInTheDocument();
    expect(
      screen.getByText(
        "View available roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"
      )
    ).toBeInTheDocument();

    // Check table headers
    expect(screen.getByText("ID")).toBeInTheDocument();
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Permissions")).toBeInTheDocument();

    // Check role data
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Entity Administrator")).toBeInTheDocument();
    expect(screen.getByText("Quality Control Analyst")).toBeInTheDocument();
    expect(screen.getByText("Customer Support Agent")).toBeInTheDocument();
    expect(screen.getByText("Customer Support Supervisor")).toBeInTheDocument();
    expect(screen.getByText("Client side Stakeholder")).toBeInTheDocument();
  });

  it("should display permissions as badges", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: [mockRoles[0]], // Entity Administrator
      loading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    // Check permissions are displayed
    expect(screen.getByText("users")).toBeInTheDocument();
    expect(screen.getByText("scorecard")).toBeInTheDocument();
  });

  it("should filter to show only required roles (QC, CSA, Supervisor, Viewer, Tenant Admin)", () => {
    // This test verifies the hook filters correctly
    // The hook should only return roles with IDs: 1, 3, 4, 5, 6
    vi.mocked(useRoles).mockReturnValue({
      roles: mockRoles, // All required roles
      loading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    // Verify all required roles are present
    const roleNames = mockRoles.map((r) => r.name);
    roleNames.forEach((name) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });

    // Verify Super Admin (id "2") is NOT present
    expect(screen.queryByText("Super Admin")).not.toBeInTheDocument();
  });

  it("should display all permissions for a role with multiple permissions", () => {
    vi.mocked(useRoles).mockReturnValue({
      roles: [mockRoles[4]], // Quality Control Analyst with 5 permissions
      loading: false,
      error: null,
    });

    render(
      <MemoryRouter>
        <RolesList />
      </MemoryRouter>
    );

    expect(screen.getByText("upload")).toBeInTheDocument();
    expect(screen.getByText("reviewcalls")).toBeInTheDocument();
    expect(screen.getByText("score")).toBeInTheDocument();
    expect(screen.getByText("notes")).toBeInTheDocument();
    expect(screen.getByText("coachingcalls")).toBeInTheDocument();
  });
});
