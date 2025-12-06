import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useStatistics } from "../useStatistics";
import { getStatistics } from "@/api/statistics";
import { handleApiError } from "@/api/client";
import type { StatisticsResponse } from "@/types/statistics";

// Mock the API client
vi.mock("@/api/statistics", () => ({
  getStatistics: vi.fn(),
}));

// Mock error handler
vi.mock("@/api/client", () => ({
  handleApiError: vi.fn(),
}));

describe("useStatistics", () => {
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
      topIssues: [
        { issue: "Issue 1", count: 20, percentage: 20.0 },
      ],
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

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should fetch statistics successfully", async () => {
    vi.mocked(getStatistics).mockResolvedValue(mockStatisticsResponse);

    const { result } = renderHook(() => useStatistics());

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.statistics).toBe(null);
    expect(result.current.error).toBe(null);

    // Wait for data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.statistics).toEqual(mockStatisticsResponse);
    expect(result.current.error).toBe(null);
    expect(getStatistics).toHaveBeenCalledWith(undefined);
  });

  it("should fetch statistics with filters", async () => {
    const filters = {
      dateFrom: "2024-01-01",
      dateTo: "2024-12-31",
      companyId: "1",
    };

    vi.mocked(getStatistics).mockResolvedValue(mockStatisticsResponse);

    const { result } = renderHook(() => useStatistics(filters));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(getStatistics).toHaveBeenCalledWith(filters);
    expect(result.current.statistics).toEqual(mockStatisticsResponse);
  });

  it("should handle API errors", async () => {
    const mockError = new Error("Network error");
    const apiError = {
      message: "Unable to connect to server",
      code: "ECONNREFUSED",
    };

    vi.mocked(getStatistics).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue(apiError);

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Unable to connect to server");
    expect(result.current.statistics).toBe(null);
    expect(handleApiError).toHaveBeenCalledWith(mockError);
  });

  it("should handle errors with fallback message", async () => {
    const mockError = new Error("Unknown error");
    const apiError = {
      message: "",
    };

    vi.mocked(getStatistics).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue(apiError);

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Failed to load statistics");
    expect(result.current.statistics).toBe(null);
  });

  it("should refetch statistics when refetch is called", async () => {
    vi.mocked(getStatistics).mockResolvedValue(mockStatisticsResponse);

    const { result } = renderHook(() => useStatistics());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(getStatistics).toHaveBeenCalledTimes(1);

    // Call refetch wrapped in act
    act(() => {
      result.current.refetch();
    });

    // Wait for loading to become true, then false again
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    }, { timeout: 2000 });

    expect(getStatistics).toHaveBeenCalledTimes(2);
  });

  it("should refetch with updated filters", async () => {
    const initialFilters = { dateFrom: "2024-01-01" };
    const updatedFilters = { dateFrom: "2024-02-01" };

    const mockedGetStatistics = vi.mocked(getStatistics);
    let resolveSecondCall!: (value: StatisticsResponse) => void;

    mockedGetStatistics
      .mockResolvedValueOnce(mockStatisticsResponse)
      .mockImplementationOnce(
        () =>
          new Promise<StatisticsResponse>((resolve) => {
            resolveSecondCall = resolve;
          })
      );

    const { result, rerender } = renderHook(
      ({ filters }) => useStatistics(filters),
      {
        initialProps: { filters: initialFilters },
      }
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(getStatistics).toHaveBeenCalledWith(initialFilters);

    // Update filters
    rerender({ filters: updatedFilters });

    await waitFor(() => {
      expect(result.current.loading).toBe(true);
      expect(result.current.statistics).toBe(null);
    });

    resolveSecondCall(mockStatisticsResponse);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(getStatistics).toHaveBeenCalledWith(updatedFilters);
    expect(result.current.statistics).toEqual(mockStatisticsResponse);
  });
});

