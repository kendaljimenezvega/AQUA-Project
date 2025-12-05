import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallLibrary } from "../CallLibrary";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";
import type { ProfileOption } from "@/features/intro/types";

// Mock dependencies
vi.mock("@/store/profileStore");
vi.mock("@/store/useCallStore");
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
vi.mock("@/components/upload/ImportCallsModal", () => ({
  ImportCallsModal: () => null,
}));

describe("CallLibrary - Read-Only Indicators (FR3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useCallStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      qcChangeTimestamp: null,
      setFilters: vi.fn(),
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

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: viewerProfile,
    });

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.getByText("Read Only");
    expect(readOnlyBadge).toBeInTheDocument();
  });

  it("should show read-only badge for Tenant Admin role", () => {
    const tenantAdminProfile: ProfileOption = {
      id: "tenant-admin",
      label: "Tenant Admin",
      initials: "TA",
      color: "yellow",
      defaultRoute: "/agents",
    };

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: tenantAdminProfile,
    });

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.getByText("Read Only");
    expect(readOnlyBadge).toBeInTheDocument();
  });

  it("should not show read-only badge for QC role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: qcProfile,
    });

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

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: supervisorProfile,
    });

    render(
      <MemoryRouter>
        <CallLibrary />
      </MemoryRouter>
    );

    const readOnlyBadge = screen.queryByText("Read Only");
    expect(readOnlyBadge).not.toBeInTheDocument();
  });
});

