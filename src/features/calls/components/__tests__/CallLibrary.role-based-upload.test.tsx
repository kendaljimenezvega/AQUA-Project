import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallLibrary } from "../CallLibrary";
import { useProfileStore } from "@/store/profileStore";
import { useCalls } from "../../hooks/useCalls";
import { useCallStore } from "@/store/useCallStore";
import type { ProfileOption } from "@/features/intro/types";

// Mock the hooks and components
vi.mock("../../hooks/useCalls", () => ({
  useCalls: vi.fn(),
}));

vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(),
}));

vi.mock("@/components/call-library/stats-cards", () => ({
  StatsCards: () => <div data-testid="stats-cards">Stats Cards</div>,
}));

vi.mock("@/components/call-library/filters-bar", () => ({
  FiltersBar: () => <div data-testid="filters-bar">Filters Bar</div>,
}));

vi.mock("@/components/call-library/calls-table", () => ({
  CallsTable: () => <div data-testid="calls-table">Calls Table</div>,
}));

vi.mock("@/components/call-library/pagination", () => ({
  Pagination: () => <div data-testid="pagination">Pagination</div>,
}));

vi.mock("@/features/upload/components/UploadModal", () => ({
  UploadModal: () => <div data-testid="upload-modal">Upload Modal</div>,
}));

vi.mock("@/lib/drillthrough-helpers", () => ({
  parseCallsLibraryUrlParams: vi.fn(() => ({})),
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe("CallLibrary - Role-Based Upload Access (FR2a)", () => {
  const mockRefetch = vi.fn();

  beforeEach(() => {
    // Reset profile store before each test
    useProfileStore.getState().clearProfile();

    // Setup default mocks
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: null,
      meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
      refetch: mockRefetch,
    } as never);

    vi.mocked(useCallStore).mockReturnValue({
      qcChangeTimestamp: null,
      filters: {
        date_from: "",
        date_to: "",
        includeCallCreationDate: true,
        includeAIAnalysisDate: false,
        includeManualReviewDate: false,
      },
      setFilters: vi.fn(),
    } as never);
  });

  it("should show upload button for QC role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    useProfileStore.getState().setSelectedProfile(qcProfile);

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.getByRole("button", {
      name: /upload new audio file/i,
    });
    expect(uploadButton).toBeInTheDocument();
  });

  it("should show upload button for Supervisor role", () => {
    const supervisorProfile: ProfileOption = {
      id: "supervisor",
      label: "Supervisor",
      initials: "SU",
      color: "green",
      defaultRoute: "/analytics",
    };

    useProfileStore.getState().setSelectedProfile(supervisorProfile);

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.getByRole("button", {
      name: /upload new audio file/i,
    });
    expect(uploadButton).toBeInTheDocument();
  });

  it("should hide upload button for CSA role", () => {
    const csaProfile: ProfileOption = {
      id: "csa",
      label: "Customer Support Agent",
      initials: "CSA",
      color: "blue",
      defaultRoute: "/calls",
    };

    useProfileStore.getState().setSelectedProfile(csaProfile);

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.queryByRole("button", {
      name: /upload new file/i,
    });
    expect(uploadButton).not.toBeInTheDocument();
  });

  it("should hide upload button for Viewer role", () => {
    const viewerProfile: ProfileOption = {
      id: "viewer",
      label: "Viewer",
      initials: "VW",
      color: "grey",
      defaultRoute: "/analytics",
    };

    useProfileStore.getState().setSelectedProfile(viewerProfile);

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.queryByRole("button", {
      name: /upload new file/i,
    });
    expect(uploadButton).not.toBeInTheDocument();
  });

  it("should hide upload button for Tenant Admin role", () => {
    const tenantAdminProfile: ProfileOption = {
      id: "tenant-admin",
      label: "Tenant Admin",
      initials: "TA",
      color: "yellow",
      defaultRoute: "/agents",
    };

    useProfileStore.getState().setSelectedProfile(tenantAdminProfile);

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.queryByRole("button", {
      name: /upload new file/i,
    });
    expect(uploadButton).not.toBeInTheDocument();
  });

  it("should hide upload button when no profile is selected", () => {
    useProfileStore.getState().clearProfile();

    renderWithRouter(<CallLibrary />);

    const uploadButton = screen.queryByRole("button", {
      name: /upload new file/i,
    });
    expect(uploadButton).not.toBeInTheDocument();
  });

  it("should render Call Library title regardless of role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    useProfileStore.getState().setSelectedProfile(qcProfile);

    renderWithRouter(<CallLibrary />);

    expect(screen.getByText("Call Library")).toBeInTheDocument();
  });
});
