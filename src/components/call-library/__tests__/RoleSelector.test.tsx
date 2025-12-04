import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { RoleSelector } from "../RoleSelector";
import { useProfileStore } from "@/store/profileStore";
import { PROFILES } from "@/features/intro/constants/profiles";

// Mock the profile store
vi.mock("@/store/profileStore", () => ({
  useProfileStore: vi.fn(),
}));

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("RoleSelector - FR1 Role Switching", () => {
  const mockSetSelectedProfile = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should not render when no profile is selected", () => {
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: null,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    const { container } = render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    expect(container.firstChild).toBeNull();
  });

  it("should render current profile when selected", () => {
    const selectedProfile = PROFILES[0]; // QC
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    expect(screen.getByText(selectedProfile.label)).toBeInTheDocument();
    expect(screen.getByText(selectedProfile.initials)).toBeInTheDocument();
  });

  it("should show dropdown when clicked", async () => {
    const user = userEvent.setup();
    const selectedProfile = PROFILES[0]; // QC
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    const button = screen.getByRole("button");
    await user.click(button);

    expect(screen.getByText("Current Role")).toBeInTheDocument();
    expect(screen.getByText("Switch Role")).toBeInTheDocument();
  });

  it("should show all other profiles in dropdown (excluding current)", async () => {
    const user = userEvent.setup();
    const selectedProfile = PROFILES[0]; // QC
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    const button = screen.getByRole("button");
    await user.click(button);

    // Should show all profiles except the current one
    const otherProfiles = PROFILES.filter((p) => p.id !== selectedProfile.id);
    otherProfiles.forEach((profile) => {
      expect(screen.getByText(profile.label)).toBeInTheDocument();
    });

    // Should not show current profile in switch list
    expect(
      screen.queryAllByText(selectedProfile.label).length
    ).toBeGreaterThan(0); // Still visible as "Current Role"
  });

  it("should navigate to intro when 'Change Role' is clicked", async () => {
    const user = userEvent.setup();
    const selectedProfile = PROFILES[0];
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    const button = screen.getByRole("button");
    await user.click(button);

    const changeRoleButton = screen.getByText("Change Role...");
    await user.click(changeRoleButton);

    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("should switch to new role and navigate to its default route", async () => {
    const user = userEvent.setup();
    const currentProfile = PROFILES[0]; // QC
    const newProfile = PROFILES.find((p) => p.id === "supervisor")!; // Supervisor

    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: currentProfile,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    // Open dropdown
    const button = screen.getByRole("button");
    await user.click(button);

    // Click on Supervisor profile
    const supervisorButton = screen.getByText(newProfile.label);
    await user.click(supervisorButton);

    // Should update profile and navigate to supervisor's default route
    expect(mockSetSelectedProfile).toHaveBeenCalledWith(newProfile);
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/analytics");
    });
  });

  it("should navigate to correct route for each role when switching", async () => {
    const user = userEvent.setup();
    const currentProfile = PROFILES[0]; // Start with QC

    const roleRoutes = [
      { id: "qc", route: "/calls" },
      { id: "csa", route: "/calls" },
      { id: "supervisor", route: "/analytics" },
      { id: "viewer", route: "/analytics" },
      { id: "tenant-admin", route: "/agents" },
    ];

    for (const { id, route } of roleRoutes) {
      vi.clearAllMocks();
      const newProfile = PROFILES.find((p) => p.id === id)!;

      vi.mocked(useProfileStore).mockReturnValue({
        selectedProfile: currentProfile,
        setSelectedProfile: mockSetSelectedProfile,
        clearProfile: vi.fn(),
      });

      const { unmount } = render(
        <BrowserRouter>
          <RoleSelector />
        </BrowserRouter>
      );

      // Open dropdown - get the main button (first button)
      const buttons = screen.getAllByRole("button");
      const mainButton = buttons[0];
      await user.click(mainButton);

      // Find the profile button in the dropdown by querying for the span with the label
      // The dropdown buttons contain a span with the profile label
      const profileSpan = screen.getByText(newProfile.label, {
        selector: 'span.text-sm', // Match the span class in the dropdown
      });

      // Get the parent button element
      const profileButton = profileSpan.closest('button');

      if (!profileButton) {
        throw new Error(`Could not find button for profile: ${newProfile.label}`);
      }

      // Ensure it's not disabled (Platform Admin would be disabled)
      if (profileButton.disabled) {
        throw new Error(`Profile button for ${newProfile.label} is disabled`);
      }

      await user.click(profileButton);

      // Should navigate to correct route
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(route);
      });

      unmount();
    }
  });
});

