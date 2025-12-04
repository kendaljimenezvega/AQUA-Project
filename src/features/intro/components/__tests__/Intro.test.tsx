import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { Intro } from "../Intro";
import { PROFILES } from "../../constants/profiles";

// Mock the profile store
const mockSetSelectedProfile = vi.fn();
vi.mock("@/store/profileStore", () => ({
  useProfileStore: (selector: (state: unknown) => unknown) => {
    if (selector.toString().includes("setSelectedProfile")) {
      return mockSetSelectedProfile;
    }
    return {
      selectedProfile: null,
      setSelectedProfile: mockSetSelectedProfile,
      clearProfile: vi.fn(),
    };
  },
}));

// Mock ThemeToggle
vi.mock("@/components/theme/ThemeToggle", () => ({
  ThemeToggle: () => <div data-testid="theme-toggle">Theme Toggle</div>,
}));

// Don't mock ProfileCard - use the real component

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("Intro - FR1 Role Picker", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render AQUA branding", () => {
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    expect(screen.getByText("AQUA")).toBeInTheDocument();
    expect(
      screen.getByText("Audit, Quality, User & Analytics")
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "The intelligent platform for performance and compliance"
      )
    ).toBeInTheDocument();
  });

  it("should render 'Select your profile' instruction", () => {
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    expect(screen.getByText("Select your profile")).toBeInTheDocument();
  });

  it("should render all profile cards including Platform Admin", () => {
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    PROFILES.forEach((profile) => {
      expect(screen.getByText(profile.label)).toBeInTheDocument();
      expect(screen.getByText(profile.initials)).toBeInTheDocument();
    });
  });

  it("should render Platform Admin as disabled (US11 requirement)", () => {
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    const platformAdminButton = screen.getByRole("button", {
      name: /platform admin/i,
    });

    expect(platformAdminButton).toBeInTheDocument();
    expect(platformAdminButton).toBeDisabled();
    expect(platformAdminButton).toHaveAttribute("aria-disabled", "true");
  });

  it("should not allow clicking disabled Platform Admin", async () => {
    const user = userEvent.setup();
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    const platformAdminButton = screen.getByRole("button", {
      name: /platform admin/i,
    });

    // Attempt to click disabled button
    await user.click(platformAdminButton);

    // Should not call setSelectedProfile or navigate
    expect(mockSetSelectedProfile).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should render theme toggle", () => {
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    expect(screen.getByTestId("theme-toggle")).toBeInTheDocument();
  });

  it("should call setSelectedProfile when a profile is clicked", async () => {
    const user = userEvent.setup();
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );

    const qcProfile = PROFILES.find((p) => p.id === "qc")!;
    const qcButton = screen.getByRole("button", { name: /quality control/i });

    await user.click(qcButton);

    expect(mockSetSelectedProfile).toHaveBeenCalledWith(qcProfile);
  });

  it("should navigate to profile's default route when clicked", async () => {
    const user = userEvent.setup();

    // Test QC (should route to /calls)
    const { unmount: unmount1 } = render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );
    const qcButton = screen.getByRole("button", { name: /quality control/i });
    await user.click(qcButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/calls");
    });
    unmount1();
    vi.clearAllMocks();

    // Test Supervisor (should route to /analytics)
    const { unmount: unmount2 } = render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );
    const supervisorButton = screen.getByRole("button", { name: /supervisor/i });
    await user.click(supervisorButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/analytics");
    });
    unmount2();
    vi.clearAllMocks();

    // Test Tenant Admin (should route to /agents)
    render(
      <BrowserRouter>
        <Intro />
      </BrowserRouter>
    );
    const tenantAdminButton = screen.getByRole("button", {
      name: /tenant admin/i,
    });
    await user.click(tenantAdminButton);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/agents");
    });
  });

  it("should navigate to correct route for each role", async () => {
    const user = userEvent.setup();

    const roleRoutes = [
      { id: "qc", label: /quality control/i, route: "/calls" },
      { id: "csa", label: /customer support agent/i, route: "/calls" },
      { id: "supervisor", label: /supervisor/i, route: "/analytics" },
      { id: "viewer", label: /viewer/i, route: "/analytics" },
      { id: "tenant-admin", label: /tenant admin/i, route: "/agents" },
    ];

    for (const { label, route } of roleRoutes) {
      vi.clearAllMocks();
      const { unmount } = render(
        <BrowserRouter>
          <Intro />
        </BrowserRouter>
      );

      const button = screen.getByRole("button", { name: label });
      await user.click(button);

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(route);
      });

      unmount();
    }
  });
});

