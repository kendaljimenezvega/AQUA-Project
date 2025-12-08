/**
 * Unit tests for US24: Organization Insights Engine
 */

import { describe, it, expect } from "vitest";
import { generateOrganizationInsights, generateDrillthroughUrl } from "../organization-insights";
import type { StatisticsData, StatisticsFilters } from "@/types/statistics";
import { ROUTES } from "@/constants/routes";

describe("generateOrganizationInsights", () => {
  const baseStatistics: StatisticsData = {
    totalCalls: 100,
    scores: {
      average: 85,
      source: "ai",
      min: 50,
      max: 100,
    },
    flaggedCalls: {
      total: 25,
      percentage: 25,
      byLevel: {
        high: { count: 5, percentage: 5 },
        medium: { count: 15, percentage: 15 },
        low: { count: 80, percentage: 80 },
      },
    },
    topIssues: [],
    scoreDistribution: {
      excellent: { range: "90-100", count: 30, percentage: 30 },
      good: { range: "75-89", count: 50, percentage: 50 },
      needsImprovement: { range: "50-74", count: 15, percentage: 15 },
      poor: { range: "0-49", count: 5, percentage: 5 },
    },
    trendByDate: [],
    byAgent: [],
    byCompany: [],
  };

  const baseFilters: StatisticsFilters = {};

  it("should return empty array when no significant issues", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      flaggedCalls: {
        total: 2,
        percentage: 2,
        byLevel: {
          high: { count: 0, percentage: 0 },
          medium: { count: 2, percentage: 2 },
          low: { count: 98, percentage: 98 },
        },
      },
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBe(0);
  });

  it("should generate insight for high-severity flags (≥5%)", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      flaggedCalls: {
        total: 25,
        percentage: 25,
        byLevel: {
          high: { count: 10, percentage: 10 },
          medium: { count: 10, percentage: 10 },
          low: { count: 80, percentage: 80 },
        },
      },
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeGreaterThan(0);
    const flagInsight = insights.find((i) => i.title.includes("High-Severity Flag"));
    expect(flagInsight).toBeDefined();
    expect(flagInsight?.category).toBe("Flag Patterns");
    expect(flagInsight?.drillthroughParams.flagged).toBe("high");
  });

  it("should generate insight for underperforming agents", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      byAgent: [
        {
          agentId: "1",
          agentName: "Agent A",
          callCount: 10,
          avgScore: 65,
          flaggedCount: 5,
        },
        {
          agentId: "2",
          agentName: "Agent B",
          callCount: 5,
          avgScore: 70,
          flaggedCount: 2,
        },
      ],
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeGreaterThan(0);
    const agentInsight = insights.find((i) =>
      i.title.includes("Underperforming Agents")
    );
    expect(agentInsight).toBeDefined();
    expect(agentInsight?.category).toBe("Agent Performance");
    expect(agentInsight?.drillthroughParams.agentId).toBe("1"); // Worst agent
  });

  it("should generate insight for top recurring issue (≥10%)", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      topIssues: [
        {
          issue: "Account Verification Missing",
          count: 15,
          percentage: 15,
        },
        {
          issue: "Poor Sentiment",
          count: 8,
          percentage: 8,
        },
      ],
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeGreaterThan(0);
    const issueInsight = insights.find((i) =>
      i.title.includes("Recurring Issue")
    );
    expect(issueInsight).toBeDefined();
    expect(issueInsight?.category).toBe("Recurring Issues");
    expect(issueInsight?.drillthroughParams.issueType).toBe(
      "Account Verification Missing"
    );
  });

  it("should generate insight for declining score trend (≥5 points)", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      trendByDate: [
        { date: "2024-01-01", avgScore: 90, callCount: 20, flaggedCount: 2 },
        { date: "2024-01-02", avgScore: 88, callCount: 25, flaggedCount: 3 },
        { date: "2024-01-03", avgScore: 85, callCount: 30, flaggedCount: 5 },
        { date: "2024-01-04", avgScore: 80, callCount: 25, flaggedCount: 6 },
      ],
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeGreaterThan(0);
    const trendInsight = insights.find((i) =>
      i.title.includes("Declining Score Trend")
    );
    expect(trendInsight).toBeDefined();
    expect(trendInsight?.category).toBe("Score Trends");
  });

  it("should generate insight for poor score distribution (≥10%)", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      scoreDistribution: {
        excellent: { range: "90-100", count: 20, percentage: 20 },
        good: { range: "75-89", count: 40, percentage: 40 },
        needsImprovement: { range: "50-74", count: 30, percentage: 30 },
        poor: { range: "0-49", count: 10, percentage: 10 },
      },
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeGreaterThan(0);
    const poorInsight = insights.find((i) =>
      i.title.includes("Poor Performance Calls")
    );
    expect(poorInsight).toBeDefined();
    expect(poorInsight?.priority).toBe("high");
    expect(poorInsight?.drillthroughParams.scoreMax).toBe("49");
  });

  it("should limit insights to 3", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      flaggedCalls: {
        total: 50,
        percentage: 50,
        byLevel: {
          high: { count: 20, percentage: 20 },
          medium: { count: 20, percentage: 20 },
          low: { count: 60, percentage: 60 },
        },
      },
      byAgent: [
        {
          agentId: "1",
          agentName: "Agent A",
          callCount: 10,
          avgScore: 60,
          flaggedCount: 8,
        },
      ],
      topIssues: [
        {
          issue: "Issue 1",
          count: 30,
          percentage: 30,
        },
      ],
      scoreDistribution: {
        excellent: { range: "90-100", count: 10, percentage: 10 },
        good: { range: "75-89", count: 20, percentage: 20 },
        needsImprovement: { range: "50-74", count: 30, percentage: 30 },
        poor: { range: "0-49", count: 40, percentage: 40 },
      },
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    expect(insights.length).toBeLessThanOrEqual(3);
  });

  it("should prioritize high priority insights", () => {
    const statistics: StatisticsData = {
      ...baseStatistics,
      flaggedCalls: {
        total: 30,
        percentage: 30,
        byLevel: {
          high: { count: 15, percentage: 15 },
          medium: { count: 10, percentage: 10 },
          low: { count: 75, percentage: 75 },
        },
      },
    };

    const insights = generateOrganizationInsights(statistics, baseFilters);
    const highPriorityInsight = insights.find((i) => i.priority === "high");
    expect(highPriorityInsight).toBeDefined();
  });

  it("should preserve filters in drillthrough params", () => {
    const filters: StatisticsFilters = {
      dateFrom: "2024-01-01",
      dateTo: "2024-01-31",
      companyId: "1",
      projectId: "2",
    };

    const statistics: StatisticsData = {
      ...baseStatistics,
      flaggedCalls: {
        total: 25,
        percentage: 25,
        byLevel: {
          high: { count: 10, percentage: 10 },
          medium: { count: 10, percentage: 10 },
          low: { count: 80, percentage: 80 },
        },
      },
    };

    const insights = generateOrganizationInsights(statistics, filters);
    expect(insights.length).toBeGreaterThan(0);
    const insight = insights[0];
    expect(insight.drillthroughParams.date_from).toBe("2024-01-01");
    expect(insight.drillthroughParams.date_to).toBe("2024-01-31");
    expect(insight.drillthroughParams.companyId).toBe("1");
    expect(insight.drillthroughParams.projectId).toBe("2");
  });
});

describe("generateDrillthroughUrl", () => {
  it("should generate URL with query parameters", () => {
    const params = {
      flagged: "high",
      date_from: "2024-01-01",
      companyId: "1",
    };

    const url = generateDrillthroughUrl(ROUTES.CALLS, params);
    expect(url).toContain(ROUTES.CALLS);
    expect(url).toContain("flagged=high");
    expect(url).toContain("date_from=2024-01-01");
    expect(url).toContain("companyId=1");
  });

  it("should handle empty params", () => {
    const url = generateDrillthroughUrl(ROUTES.CALLS, {});
    expect(url).toBe(ROUTES.CALLS);
  });

  it("should filter out empty values", () => {
    const params = {
      flagged: "high",
      date_from: "",
      companyId: "1",
    };

    const url = generateDrillthroughUrl(ROUTES.CALLS, params);
    expect(url).not.toContain("date_from=");
    expect(url).toContain("flagged=high");
    expect(url).toContain("companyId=1");
  });
});

