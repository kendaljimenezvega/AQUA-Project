import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallLibrary } from "../CallLibrary";
import { useCalls } from "../../hooks/useCalls";
import type { CallRecord } from "@/lib/call-mappers";

vi.mock("../../hooks/useCalls");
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
        <div role="alert" aria-live="assertive" aria-atomic="true">
          <div>Error loading calls</div>
          <div>{error}</div>
          {onRetry && <button onClick={onRetry}>Retry</button>}
        </div>
      ) : (
        "Calls Table"
      )}
    </div>
  ),
}));
vi.mock("@/components/call-library/filters-bar", () => ({
  FiltersBar: () => <div data-testid="filters-bar">Filters Bar</div>,
}));
vi.mock("@/components/call-library/stats-cards", () => ({
  StatsCards: () => <div data-testid="stats-cards">Stats Cards</div>,
}));
vi.mock("@/components/call-library/pagination", () => ({
  Pagination: () => <div data-testid="pagination">Pagination</div>,
}));
vi.mock("@/components/common/EmptyState", () => ({
  EmptyState: ({ title }: { title: string }) => (
    <div data-testid="empty-state">{title}</div>
  ),
}));
vi.mock("@/components/common/LoadingSpinner", () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}));
vi.mock("@/features/upload/components/UploadModal", () => ({
  UploadModal: () => null,
}));

vi.mock("@/lib/drillthrough-helpers", () => ({
  parseCallsLibraryUrlParams: vi.fn(() => ({})),
}));

vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(() => ({
    qcChangeTimestamp: null,
    setFilters: vi.fn(),
    filters: {
      date_from: "",
      date_to: "",
      includeCallCreationDate: true,
      includeAIAnalysisDate: false,
      includeManualReviewDate: false,
    },
  })),
}));

const mockUseCalls = vi.mocked(useCalls);

const renderWithRouter = (component: React.ReactElement) => {
  return render(<MemoryRouter>{component}</MemoryRouter>);
};

describe("CallLibrary ARIA Live Regions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should have aria-live='polite' and aria-busy='true' when loading", () => {
    mockUseCalls.mockReturnValue({
      calls: [],
      loading: true,
      error: null,
      meta: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<CallLibrary />);

    const loadingContainer = screen.getByLabelText("Loading calls");
    expect(loadingContainer).toBeInTheDocument();
    expect(loadingContainer).toHaveAttribute("aria-live", "polite");
    expect(loadingContainer).toHaveAttribute("aria-busy", "true");
  });

  it("should have role='alert' and aria-live='assertive' for error messages", () => {
    mockUseCalls.mockReturnValue({
      calls: [],
      loading: false,
      error: "Failed to load calls",
      meta: null,
      refetch: vi.fn(),
    });

    renderWithRouter(<CallLibrary />);

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Failed to load calls");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("aria-atomic", "true");
    // Error message should be in the alert
    expect(alert).toHaveTextContent("Error loading calls");
  });

  it("should remove aria-busy when not loading", async () => {
    mockUseCalls.mockReturnValue({
      calls: [
        { id: "1", callId: "call-1" } as Partial<CallRecord> as CallRecord,
      ],
      loading: false,
      error: null,
      meta: { count: 1, page: 1, pageSize: 10, totalPages: 1 },
      refetch: vi.fn(),
    });

    renderWithRouter(<CallLibrary />);

    await waitFor(() => {
      expect(screen.queryByLabelText("Loading calls")).not.toBeInTheDocument();
    });
  });
});
