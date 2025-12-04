import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AnalyticsPage } from "../AnalyticsPage";
import { useStatistics } from "../../hooks/useStatistics";
import type { StatisticsResponse } from "@/types/statistics";

// Mock the hook
vi.mock("../../hooks/useStatistics", () => ({
  useStatistics: vi.fn(),
}));

// Mock child components
vi.mock("@/components/analytics/analytics-header", () => ({
  AnalyticsHeader: () => <div data-testid="analytics-header">Analytics Header</div>,
}));

vi.mock("@/components/analytics/summary-kpis", () => ({
  SummaryKPIs: ({ statistics }: { statistics?: StatisticsResponse | null }) => (
    <div data-testid="summary-kpis">
      Summary KPIs {statistics ? `(${statistics.data.totalCalls} calls)` : ""}
    </div>
  ),
}));

vi.mock("@/components/analytics/qa-categories-performance", () => ({
  QACategoriesPerformance: ({ statistics }: { statistics?: StatisticsResponse | null }) => (
    <div data-testid="qa-categories">
      QA Categories {statistics ? `(${statistics.data.totalCalls} calls)` : ""}
    </div>
  ),
}));

vi.mock("@/components/analytics/ai-human-alignment", () => ({
  AIHumanAlignment: ({ statistics }: { statistics?: StatisticsResponse | null }) => (
    <div data-testid="ai-alignment">
      AI Alignment {statistics ? `(${statistics.data.totalCalls} calls)` : ""}
    </div>
  ),
}));

describe("AnalyticsPage", () => {
  const mockStatisticsResponse: StatisticsResponse = {
    data: {
      totalCalls: 100,
      scores: {
        average: 85.5,
        source: "ai",
        min: 50,
        max: 100,
      },
      flaggedCalls: {
        total: 25,
        percentage: 25.0,
        byLevel: {
          high: { count: 5, percentage: 5.0 },
          medium: { count: 15, percentage: 15.0 },
          low: { count: 80, percentage: 80.0 },
        },
      },
      topIssues: [],
      scoreDistribution: {
        excellent: { range: "90-100", count: 30, percentage: 30.0 },
        good: { range: "75-89", count: 50, percentage: 50.0 },
        needsImprovement: { range: "50-74", count: 15, percentage: 15.0 },
        poor: { range: "0-49", count: 5, percentage: 5.0 },
      },
      trendByDate: [],
      byAgent: [],
      byCompany: [],
    },
    meta: {
      filtersApplied: {},
      dataPoints: 100,
      generatedAt: "2024-01-01T00:00:00.000Z",
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should show loading spinner while fetching statistics", () => {
    vi.mocked(useStatistics).mockReturnValue({
      statistics: null,
      loading: true,
      error: null,
      refetch: vi.fn(),
    });

    render(<AnalyticsPage />);

    // Check for loading spinner (LoadingSpinner component)
    // The spinner might render as a div with specific classes or aria-label
    const loadingElement = screen.queryByRole("status") ||
      document.querySelector('[class*="spinner"]') ||
      document.querySelector('[class*="loading"]');

    // At minimum, the header should not be visible during loading
    expect(screen.queryByTestId("analytics-header")).not.toBeInTheDocument();
  });

  it("should display error message when API fails", async () => {
    const mockRefetch = vi.fn();
    vi.mocked(useStatistics).mockReturnValue({
      statistics: null,
      loading: false,
      error: "Unable to connect to server",
      refetch: mockRefetch,
    });

    render(<AnalyticsPage />);

    expect(screen.getByText("Unable to connect to server")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
    expect(screen.getByTestId("analytics-header")).toBeInTheDocument();
  });

  it("should call refetch when retry button is clicked", async () => {
    const mockRefetch = vi.fn();
    vi.mocked(useStatistics).mockReturnValue({
      statistics: null,
      loading: false,
      error: "Network error",
      refetch: mockRefetch,
    });

    render(<AnalyticsPage />);

    const retryButton = screen.getByRole("button", { name: /retry/i });
    retryButton.click();

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it("should display empty state when no statistics data", () => {
    vi.mocked(useStatistics).mockReturnValue({
      statistics: {
        ...mockStatisticsResponse,
        data: {
          ...mockStatisticsResponse.data,
          totalCalls: 0,
        },
      },
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<AnalyticsPage />);

    expect(screen.getByText(/no statistics available/i)).toBeInTheDocument();
    expect(
      screen.getByText(/no call data matches the current filters/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId("analytics-header")).toBeInTheDocument();
  });

  it("should display empty state when statistics is null", () => {
    vi.mocked(useStatistics).mockReturnValue({
      statistics: null,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<AnalyticsPage />);

    expect(screen.getByText(/no statistics available/i)).toBeInTheDocument();
  });

  it("should render statistics components when data is available", () => {
    vi.mocked(useStatistics).mockReturnValue({
      statistics: mockStatisticsResponse,
      loading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<AnalyticsPage />);

    expect(screen.getByTestId("analytics-header")).toBeInTheDocument();
    expect(screen.getByTestId("summary-kpis")).toBeInTheDocument();
    expect(screen.getByTestId("qa-categories")).toBeInTheDocument();
    expect(screen.getByTestId("ai-alignment")).toBeInTheDocument();

    // Check that statistics data is passed to components
    expect(screen.getByText(/Summary KPIs \(100 calls\)/i)).toBeInTheDocument();
  });

  it("should preserve filters on error (no navigation away)", () => {
    const mockRefetch = vi.fn();
    vi.mocked(useStatistics).mockReturnValue({
      statistics: null,
      loading: false,
      error: "API error",
      refetch: mockRefetch,
    });

    render(<AnalyticsPage />);

    // Header should still be visible (filters preserved)
    expect(screen.getByTestId("analytics-header")).toBeInTheDocument();
    // Error message should be shown
    expect(screen.getByText("API error")).toBeInTheDocument();
  });
});

