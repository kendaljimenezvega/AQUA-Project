import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AnalyticsPage } from "../AnalyticsPage";
import { useStatistics } from "../../hooks/useStatistics";

vi.mock("../../hooks/useStatistics");

// Mock profile store to allow access (supervisor role)
vi.mock("@/store/profileStore", () => ({
  useProfileStore: (
    selector: (state: {
      selectedProfile: { id: string; label: string } | null;
      setSelectedProfile: () => void;
      clearProfile: () => void;
    }) => unknown
  ) => {
    const mockState = {
      selectedProfile: { id: "supervisor", label: "Supervisor" },
      setSelectedProfile: vi.fn(),
      clearProfile: vi.fn(),
    };
    return selector ? selector(mockState) : mockState;
  },
}));
vi.mock("@/components/analytics/analytics-header", () => ({
  AnalyticsHeader: () => (
    <div data-testid="analytics-header">Analytics Header</div>
  ),
}));
vi.mock("@/components/analytics/summary-kpis", () => ({
  SummaryKPIs: () => <div data-testid="summary-kpis">Summary KPIs</div>,
}));
vi.mock("@/components/analytics/qa-categories-performance", () => ({
  QACategoriesPerformance: () => (
    <div data-testid="qa-categories">QA Categories</div>
  ),
}));
vi.mock("@/components/analytics/ai-human-alignment", () => ({
  AIHumanAlignment: () => (
    <div data-testid="ai-human-alignment">AI Human Alignment</div>
  ),
}));
vi.mock("@/components/common/LoadingSpinner", () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}));
vi.mock("@/components/common/EmptyState", () => ({
  EmptyState: ({ title }: { title: string }) => (
    <div data-testid="empty-state">{title}</div>
  ),
}));

const mockUseStatistics = vi.mocked(useStatistics);

describe("AnalyticsPage ARIA Live Regions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should have aria-live='polite' and aria-busy='true' when loading", () => {
    mockUseStatistics.mockReturnValue({
      statistics: null,
      loading: true,
      error: null,
      refetch: vi.fn(),
    });

    render(
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    );

    const loadingContainer = screen.getByLabelText("Loading statistics");
    expect(loadingContainer).toBeInTheDocument();
    expect(loadingContainer).toHaveAttribute("aria-live", "polite");
    expect(loadingContainer).toHaveAttribute("aria-busy", "true");
  });

  it("should have role='alert' and aria-live='assertive' for error messages", () => {
    mockUseStatistics.mockReturnValue({
      statistics: null,
      loading: false,
      error: "Failed to load statistics",
      refetch: vi.fn(),
    });

    render(
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    );

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent(
      "No data available for the requested filter set"
    );
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("aria-atomic", "true");
  });
});
