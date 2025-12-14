import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallLibrary } from "../CallLibrary";
import { useCallStore } from "@/store/useCallStore";
import type { ProfileOption } from "@/features/intro/types";

// Mock dependencies
const mockSelectedProfile = vi.fn();
vi.mock("@/store/profileStore", () => ({
  useProfileStore: (selector: (state: { selectedProfile: ProfileOption | null }) => ProfileOption | null) => {
    return selector({ selectedProfile: mockSelectedProfile() });
  },
}));

vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(),
}));
vi.mock("@/features/calls/hooks/useCalls", () => ({
  useCalls: () => ({
    calls: [],
    loading: false,
    error: null,
    meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
    refetch: vi.fn(),
  }),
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
vi.mock("@/features/upload/components/ImportCallsModal", () => ({
  ImportCallsModal: () => null,
}));

describe("CallLibrary - Read-Only Indicators (FR3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelectedProfile.mockReturnValue(null);
    (useCallStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      qcChangeTimestamp: null,
      setFilters: vi.fn(),
      filters: {},
      updateFilter: vi.fn(),
    });
  });

  it("should show read-only badge for Viewer role", () => {
    const viewerProfile: ProfileOption = {
      id: "viewer",
      label: "Viewer",
      initials: "VW",
      color: "grey",
      defaultRoute: "/analytics",
    };

    mockSelectedProfile.mockReturnValue(viewerProfile);

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.getByText("Read Only");
    expect(readOnlyBadge).toBeInTheDocument();
    expect(readOnlyBadge).toHaveClass("bg-muted", "text-muted-foreground");
  });

  it("should show read-only badge for Tenant Admin role", () => {
    const tenantAdminProfile: ProfileOption = {
      id: "tenant-admin",
      label: "Tenant Admin",
      initials: "TA",
      color: "yellow",
      defaultRoute: "/agents",
    };

    mockSelectedProfile.mockReturnValue(tenantAdminProfile);

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.getByText("Read Only");
    expect(readOnlyBadge).toBeInTheDocument();
    expect(readOnlyBadge).toHaveClass("bg-muted", "text-muted-foreground");
  });

  it("should not show read-only badge for QC role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    mockSelectedProfile.mockReturnValue(qcProfile);

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.queryByText("Read Only");
    expect(readOnlyBadge).not.toBeInTheDocument();
  });

  it("should not show read-only badge for Supervisor role", () => {
    const supervisorProfile: ProfileOption = {
      id: "supervisor",
      label: "Supervisor",
      initials: "SU",
      color: "green",
      defaultRoute: "/analytics",
    };

    mockSelectedProfile.mockReturnValue(supervisorProfile);

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.queryByText("Read Only");
    expect(readOnlyBadge).not.toBeInTheDocument();
  });
});

