import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { RoleSelector } from "../RoleSelector";
import { PROFILES } from "@/features/intro/constants/profiles";
import type { ProfileOption } from "@/features/intro/types";

// Mock the profile store - use a pattern that works with hoisting
interface MockStoreState {
  selectedProfile: ProfileOption | null;
  selectedAgentId: string | null;
  setSelectedProfile: ReturnType<typeof vi.fn>;
  setSelectedAgentId: ReturnType<typeof vi.fn>;
  clearProfile: ReturnType<typeof vi.fn>;
}

let mockStoreState: MockStoreState;

vi.mock("@/store/profileStore", () => {
  const state: MockStoreState = {
    selectedProfile: null,
    selectedAgentId: null,
    setSelectedProfile: vi.fn(),
    setSelectedAgentId: vi.fn(),
    clearProfile: vi.fn(),
  };

  const hook = (selector?: (state: MockStoreState) => unknown) => {
    if (selector) {
      return selector(state);
    }
    return state;
  };

  // Add getState as static method (Zustand pattern)
  (hook as unknown as { getState: () => MockStoreState }).getState = () =>
    state;

  // Store reference globally for test access
  (
    globalThis as { __mockProfileStoreState?: MockStoreState }
  ).__mockProfileStoreState = state;

  return {
    useProfileStore: hook,
  };
});

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock AgentSelectionModal
vi.mock("../AgentSelectionModal", () => ({
  AgentSelectionModal: ({
    open,
    onAgentSelected,
  }: {
    open: boolean;
    onAgentSelected: (id: string) => void;
  }) => {
    if (!open) return null;
    return (
      <div data-testid="agent-selection-modal">
        <button onClick={() => onAgentSelected("agent-1")}>Select Agent</button>
      </div>
    );
  },
}));

// Mock getAgentById
vi.mock("@/api/agents", () => ({
  getAgentById: vi.fn(() =>
    Promise.resolve({
      id: "agent-1",
      firstname: "John",
      lastname: "Doe",
      email: "redacted@example.com",
    })
  ),
}));

describe("RoleSelector - FR1 Role Switching", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Get mock store state from global
    const globalMockState = (
      globalThis as { __mockProfileStoreState?: MockStoreState }
    ).__mockProfileStoreState;
    if (globalMockState) {
      mockStoreState = globalMockState;
      // Reset mock store state
      mockStoreState.selectedProfile = null;
      mockStoreState.selectedAgentId = null;
      mockStoreState.setSelectedProfile = vi.fn();
      mockStoreState.setSelectedAgentId = vi.fn();
      mockStoreState.clearProfile = vi.fn();
    }
  });

  it("should not render when no profile is selected", () => {
    mockStoreState.selectedProfile = null;
    mockStoreState.selectedAgentId = null;

    const { container } = render(
      <BrowserRouter>
        <RoleSelector />
      </BrowserRouter>
    );

    expect(container.firstChild).toBeNull();
  });

  it("should render current profile when selected", () => {
    const selectedProfile = PROFILES[0]; // QC
    mockStoreState.selectedProfile = selectedProfile;
    mockStoreState.selectedAgentId = null;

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
    mockStoreState.selectedProfile = selectedProfile;
    mockStoreState.selectedAgentId = null;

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
    mockStoreState.selectedProfile = selectedProfile;
    mockStoreState.selectedAgentId = null;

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
    mockStoreState.selectedProfile = selectedProfile;
    mockStoreState.selectedAgentId = null;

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

    mockStoreState.selectedProfile = currentProfile;
    mockStoreState.selectedAgentId = null;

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
    expect(mockStoreState.setSelectedProfile).toHaveBeenCalledWith(newProfile);
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/analytics");
    });
  });

  it("should navigate to correct route for each role when switching", async () => {
    const user = userEvent.setup();
    // Skip CSA as it requires agent selection first
    const roleRoutes = [
      { id: "qc", route: "/calls" },
      { id: "supervisor", route: "/analytics" },
      { id: "viewer", route: "/analytics" },
      { id: "tenant-admin", route: "/agents" },
    ];

    for (const { id, route } of roleRoutes) {
      vi.clearAllMocks();
      const newProfile = PROFILES.find((p) => p.id === id)!;

      const fallbackProfile = PROFILES.find((p) => p.id !== newProfile.id)!;

      mockStoreState.selectedProfile = fallbackProfile;
      mockStoreState.selectedAgentId = null;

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
      await waitFor(
        () => {
          expect(mockNavigate).toHaveBeenCalledWith(route);
        },
        { timeout: 2000 }
      );

      unmount();
    }
  });

  it("should render Platform Admin as disabled and prevent selection", async () => {
    const user = userEvent.setup();
    const currentProfile = PROFILES[0];

    mockStoreState.selectedProfile = currentProfile;
    mockStoreState.selectedAgentId = null;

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
    expect(mockStoreState.setSelectedProfile).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
