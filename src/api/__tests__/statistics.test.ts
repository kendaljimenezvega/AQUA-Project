import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getStatistics, getStatisticsDrillthrough } from "../statistics";
import { apiClient } from "../client";
import type { StatisticsResponse, DrillthroughResponse } from "@/types/statistics";

// Mock the API client
vi.mock("../client", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

// Mock endpoints - endpoints are used in the actual implementation
vi.mock("../endpoints", () => ({
  endpoints: {
    statistics: () => "/api/v1/statistics",
    statisticsDrillthrough: () => "/api/v1/statistics/drillthrough",
  },
}));

// Mock buildQueryString
vi.mock("@/lib/api-helpers", () => ({
  buildQueryString: (params: Record<string, unknown>) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  },
}));

describe("Statistics API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getStatistics", () => {
    it("should fetch statistics without filters", async () => {
      const mockResponse: StatisticsResponse = {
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

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getStatistics();

      expect(apiClient.get).toHaveBeenCalledWith("/api/v1/statistics");
      expect(result).toEqual(mockResponse);
    });

    it("should fetch statistics with filters", async () => {
      const filters = {
        dateFrom: "2024-01-01",
        dateTo: "2024-12-31",
        companyId: "1",
        projectId: "2",
        agentId: "3",
      };

      const mockResponse: StatisticsResponse = {
        data: {
          totalCalls: 50,
          scores: {
            average: 90.0,
            source: "final",
            min: 75,
            max: 100,
          },
          flaggedCalls: {
            total: 10,
            percentage: 20.0,
            byLevel: {
              high: { count: 2, percentage: 4.0 },
              medium: { count: 5, percentage: 10.0 },
              low: { count: 43, percentage: 86.0 },
            },
          },
          topIssues: [],
          scoreDistribution: {
            excellent: { range: "90-100", count: 30, percentage: 60.0 },
            good: { range: "75-89", count: 15, percentage: 30.0 },
            needsImprovement: { range: "50-74", count: 5, percentage: 10.0 },
            poor: { range: "0-49", count: 0, percentage: 0.0 },
          },
          trendByDate: [],
          byAgent: [],
          byCompany: [],
        },
        meta: {
          filtersApplied: filters,
          dataPoints: 50,
          generatedAt: "2024-01-01T00:00:00.000Z",
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getStatistics(filters);

      expect(apiClient.get).toHaveBeenCalledWith(
        "/api/v1/statistics?dateFrom=2024-01-01&dateTo=2024-12-31&companyId=1&projectId=2&agentId=3"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should handle API errors", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(getStatistics()).rejects.toThrow("Network error");
    });
  });

  describe("getStatisticsDrillthrough", () => {
    it("should fetch drillthrough data with filters", async () => {
      const filters = {
        dateFrom: "2024-01-01",
        flagLevel: "high" as const,
        scoreRange: "poor" as const,
      };

      const mockResponse: DrillthroughResponse = {
        data: [],
        meta: {
          drillContext: "high flags with poor scores",
          filters,
          count: 0,
          generatedAt: "2024-01-01T00:00:00.000Z",
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getStatisticsDrillthrough(filters);

      expect(apiClient.get).toHaveBeenCalledWith(
        "/api/v1/statistics/drillthrough?dateFrom=2024-01-01&flagLevel=high&scoreRange=poor"
      );
      expect(result).toEqual(mockResponse);
    });
  });
});

