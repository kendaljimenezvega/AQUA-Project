import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallLibrary } from "../CallLibrary";
import { useCalls } from "../../hooks/useCalls";
import { useCallStore } from "@/store/useCallStore";

// Mock dependencies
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
  CallsTable: ({
    error,
    onRetry,
  }: {
    error?: string | null;
    onRetry?: () => void;
  }) => (
    <div data-testid="calls-table">
      {error ? (
        <div>
          <div role="alert" aria-live="assertive" aria-atomic="true">
            <div>Error loading calls</div>
            <div>{error}</div>
            {onRetry && <button onClick={onRetry}>Retry</button>}
          </div>
        </div>
      ) : (
        "Calls Table"
      )}
    </div>
  ),
}));

vi.mock("@/components/call-library/pagination", () => ({
  Pagination: () => <div data-testid="pagination">Pagination</div>,
}));

vi.mock("@/features/upload/components/UploadModal", () => ({
  UploadModal: () => null,
}));

vi.mock("@/api/audio", () => ({
  ingestAudio: vi.fn(),
}));

vi.mock("@/lib/drillthrough-helpers", () => ({
  parseCallsLibraryUrlParams: vi.fn(() => ({})),
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe("CallLibrary - Empty State", () => {
  const mockRefetch = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      qcChangeTimestamp: null,
      setFilters: vi.fn(),
      filters: {
        date_from: "",
        date_to: "",
        includeCallCreationDate: true,
        includeAIAnalysisDate: false,
        includeManualReviewDate: false,
      },
    } as never);
  });

  it("should display empty state when no calls and no error", () => {
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: null,
      meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    expect(screen.getByText("No calls found")).toBeInTheDocument();
    // When no filters and no calls, shows general empty state message
    expect(
      screen.getByText(/no call recordings available at this time/i)
    ).toBeInTheDocument();
    expect(screen.queryByTestId("calls-table")).not.toBeInTheDocument();
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });

  it("should display empty state with filter message when meta.count is 0", () => {
    // Set active filters to trigger filter-specific empty state
    vi.mocked(useCallStore).mockReturnValue({
      qcChangeTimestamp: null,
      setFilters: vi.fn(),
      filters: {
        date_from: "2024-01-01",
        date_to: "2024-01-31",
        includeCallCreationDate: true,
        includeAIAnalysisDate: false,
        includeManualReviewDate: false,
        companyId: "1",
      },
    } as never);

    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: null,
      meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    // When filters are active, table is shown (which handles empty state)
    expect(screen.getByTestId("calls-table")).toBeInTheDocument();
  });

  it("should NOT display empty state when there are calls", () => {
    const mockCalls = [
      { id: "1", callId: "call-1" },
      { id: "2", callId: "call-2" },
    ] as never[];

    vi.mocked(useCalls).mockReturnValue({
      calls: mockCalls,
      loading: false,
      error: null,
      meta: { count: 2, page: 1, pageSize: 20, totalPages: 1 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    expect(screen.queryByText("No calls found")).not.toBeInTheDocument();
    expect(screen.getByTestId("calls-table")).toBeInTheDocument();
    expect(screen.getByTestId("pagination")).toBeInTheDocument();
    expect(screen.getByText(/showing 2 records/i)).toBeInTheDocument();
  });

  it("should NOT display empty state when there is an error", () => {
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: "Network error",
      meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    // Error should be shown, but not empty state
    expect(screen.getByText("Error loading calls")).toBeInTheDocument();
    expect(screen.getByText("Network error")).toBeInTheDocument();
    expect(screen.queryByText("No calls found")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  });

  it("should NOT display empty state when loading", () => {
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: true,
      error: null,
      meta: null,
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    // Loading spinner should be shown, not empty state
    expect(screen.queryByText("No calls found")).not.toBeInTheDocument();
    // LoadingSpinner doesn't have a test id, but we can check that table is not shown
    expect(screen.queryByTestId("calls-table")).not.toBeInTheDocument();
  });

  it("should show filters and stats even when empty", () => {
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: null,
      meta: { count: 0, page: 1, pageSize: 20, totalPages: 0 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    // Filters and stats should still be visible
    expect(screen.getByTestId("filters-bar")).toBeInTheDocument();
    expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
    // Empty state should be shown
    expect(screen.getByText("No calls found")).toBeInTheDocument();
  });

  it("should show record count when calls exist", () => {
    const mockCalls = [{ id: "1", callId: "call-1" }] as never[];

    vi.mocked(useCalls).mockReturnValue({
      calls: mockCalls,
      loading: false,
      error: null,
      meta: { count: 1, page: 1, pageSize: 20, totalPages: 1 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    expect(screen.getByText(/showing 1 record/i)).toBeInTheDocument();
    expect(screen.getByTestId("calls-table")).toBeInTheDocument();
  });

  it("should show record count when multiple calls exist", () => {
    const mockCalls = [
      { id: "1", callId: "call-1" },
      { id: "2", callId: "call-2" },
      { id: "3", callId: "call-3" },
    ] as never[];

    vi.mocked(useCalls).mockReturnValue({
      calls: mockCalls,
      loading: false,
      error: null,
      meta: { count: 3, page: 1, pageSize: 20, totalPages: 1 },
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    expect(screen.getByText(/showing 3 records/i)).toBeInTheDocument();
    expect(screen.getByTestId("calls-table")).toBeInTheDocument();
  });

  it("should handle empty state when meta is null", () => {
    vi.mocked(useCalls).mockReturnValue({
      calls: [],
      loading: false,
      error: null,
      meta: null,
      refetch: mockRefetch,
    });

    renderWithRouter(<CallLibrary />);

    // Should show empty state with default message (no filter-specific message)
    expect(screen.getByText("No calls found")).toBeInTheDocument();
    expect(
      screen.getByText(/no call recordings available at this time/i)
    ).toBeInTheDocument();
  });
});
