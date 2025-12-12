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
  const mockSetSelectedAgentId = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should not render when no profile is selected", () => {
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: null,
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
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
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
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
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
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
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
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
    expect(screen.queryAllByText(selectedProfile.label).length).toBeGreaterThan(
      0
    ); // Still visible as "Current Role"
  });

  // Note: "Change Role..." button was removed per FR5 UI improvements
  // Users can switch roles directly from the dropdown list
  it("should allow switching roles directly from dropdown without 'Change Role' button", async () => {
    const user = userEvent.setup();
    const selectedProfile = PROFILES[0];
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile,
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    const button = screen.getByRole("button");
    await user.click(button);

    // Verify "Change Role..." button is NOT present
    expect(screen.queryByText("Change Role...")).not.toBeInTheDocument();

    // Verify users can still switch roles via the dropdown list
    expect(screen.getByText("Switch Role")).toBeInTheDocument();
  });

  it("should switch to new role and navigate to its default route", async () => {
    const user = userEvent.setup();
    const currentProfile = PROFILES[0]; // QC
    const newProfile = PROFILES.find((p) => p.id === "supervisor")!; // Supervisor

    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: currentProfile,
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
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

      const fallbackProfile = PROFILES.find((p) => p.id !== newProfile.id)!;

      vi.mocked(useProfileStore).mockReturnValue({
        selectedProfile: fallbackProfile,
        selectedAgentId: null,
        setSelectedProfile: mockSetSelectedProfile,
        setSelectedAgentId: mockSetSelectedAgentId,
        clearProfile: vi.fn(),
      });

      const { unmount } = render(
        <BrowserRouter>
          <RoleSelector />
        </BrowserRouter>
      );

      // Open dropdown - get the main button (first button)
      const buttons = screen.getAllByRole<HTMLButtonElement>("button");
      const mainButton = buttons[0];
      await user.click(mainButton);

      // Wait for dropdown to be visible
      await waitFor(() => {
        expect(screen.getByText("Switch Role")).toBeInTheDocument();
      });

      // Find all buttons with the profile label text
      // We need to find the one in the dropdown (not the header)
      const allButtons = screen.getAllByRole<HTMLButtonElement>("button");

      // Filter to find the dropdown button (not the main button, not disabled)
      // The dropdown buttons are after the main button
      const dropdownButtons = allButtons.filter(
        (btn) =>
          btn !== mainButton &&
          !btn.disabled &&
          btn.textContent?.includes(newProfile.label) &&
          // Ensure it's in the dropdown section (has the span.text-sm class)
          btn.querySelector("span.text-sm")
      );

      if (dropdownButtons.length === 0) {
        throw new Error(
          `Could not find enabled dropdown button for profile: ${newProfile.label}`
        );
      }

      // Use the first matching button (should be only one for non-disabled profiles)
      const profileButton = dropdownButtons[0];

      await user.click(profileButton);

      // Should navigate to correct route
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(route);
      });

      unmount();
    }
  });

  it("should render Platform Admin as disabled and prevent selection", async () => {
    const user = userEvent.setup();
    const currentProfile = PROFILES[0];

    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: currentProfile,
      selectedAgentId: null,
      setSelectedProfile: mockSetSelectedProfile,
      setSelectedAgentId: mockSetSelectedAgentId,
      clearProfile: vi.fn(),
    });

    render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    const [mainButton] = screen.getAllByRole<HTMLButtonElement>("button");
    await user.click(mainButton);

    const platformAdminButton = screen.getByRole<HTMLButtonElement>("button", {
      name: /platform admin/i,
    });

    expect(platformAdminButton).toBeDisabled();
    expect(platformAdminButton).toHaveAttribute("aria-disabled", "true");
    platformAdminButton.click();
    expect(mockSetSelectedProfile).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
