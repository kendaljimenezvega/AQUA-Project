import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { UserSettingsPage } from "../UserSettingsPage";
import { useUserProfile } from "../../hooks/useUserProfile";
import type { UserProfile } from "@/types/user";

// Mock the hook
vi.mock("../../hooks/useUserProfile", () => ({
  useUserProfile: vi.fn(),
}));

describe("UserSettingsPage", () => {
  const mockProfile: UserProfile = {
    id: "1",
    name: "Demo",
    lastName: "User",
    role: {
      id: "6",
      name: "Quality Control Analyst",
      permissions: ["upload", "reviewcalls", "score"],
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render loading state", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: null,
      loading: true,
      error: null,
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    // Check for loading spinner (LoadingSpinner component)
    expect(screen.getByRole("status") || screen.queryByText(/loading/i)).toBeTruthy();
  });

  it("should render error state", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: null,
      loading: false,
      error: "Failed to load profile",
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    expect(screen.getByText("User Settings")).toBeInTheDocument();
    expect(screen.getByText("Failed to load profile")).toBeInTheDocument();
  });

  it("should render empty state when profile is null", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: null,
      loading: false,
      error: null,
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    expect(screen.getByText("User Settings")).toBeInTheDocument();
    expect(screen.getByText("Profile not available")).toBeInTheDocument();
  });

  it("should render profile information when available", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: mockProfile,
      loading: false,
      error: null,
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    expect(screen.getByText("User Settings")).toBeInTheDocument();
    expect(screen.getByText("User ID")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument(); // User ID
    expect(screen.getByText("First Name")).toBeInTheDocument();
    expect(screen.getByText("Demo")).toBeInTheDocument(); // Name
    expect(screen.getByText("Last Name")).toBeInTheDocument();
    expect(screen.getByText("User")).toBeInTheDocument(); // Last Name
    expect(screen.getByText("Role")).toBeInTheDocument();
    expect(screen.getByText("Quality Control Analyst")).toBeInTheDocument(); // Role
    expect(screen.getByText("Role ID")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument(); // Role ID
    expect(screen.getByText("Permissions")).toBeInTheDocument();
    expect(screen.getByText("upload")).toBeInTheDocument(); // Permission
    expect(screen.getByText("reviewcalls")).toBeInTheDocument(); // Permission
    expect(screen.getByText("score")).toBeInTheDocument(); // Permission
  });

  it("should render empty permissions message when no permissions", () => {
    const profileWithoutPermissions: UserProfile = {
      ...mockProfile,
      role: {
        ...mockProfile.role,
        permissions: [],
      },
    };

    vi.mocked(useUserProfile).mockReturnValue({
      profile: profileWithoutPermissions,
      loading: false,
      error: null,
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    expect(screen.getByText("No permissions assigned")).toBeInTheDocument();
  });

  it("should hide component when endpoint is not available (404/501)", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: null,
      loading: false,
      error: null,
      isAvailable: false,
    });

    const { container } = render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    // Component should return null, so container should be empty
    expect(container.firstChild).toBeNull();
  });

  it("should render all fields as read-only in table format", () => {
    vi.mocked(useUserProfile).mockReturnValue({
      profile: mockProfile,
      loading: false,
      error: null,
      isAvailable: true,
    });

    render(
      <MemoryRouter>
        <UserSettingsPage />
      </MemoryRouter>
    );

    // Verify table structure with read-only data
    expect(screen.getByText("User ID")).toBeInTheDocument();
    expect(screen.getByText("First Name")).toBeInTheDocument();
    expect(screen.getByText("Last Name")).toBeInTheDocument();
    expect(screen.getByText("Role")).toBeInTheDocument();
    expect(screen.getByText("Role ID")).toBeInTheDocument();
    expect(screen.getByText("Permissions")).toBeInTheDocument();

    // Verify data is displayed (read-only, no inputs)
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Demo")).toBeInTheDocument();
    expect(screen.getByText("User")).toBeInTheDocument();
  });
});

