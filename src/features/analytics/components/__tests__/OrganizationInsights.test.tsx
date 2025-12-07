/**
 * Integration tests for US24: OrganizationInsights component
 */

import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { OrganizationInsights } from "../OrganizationInsights";
import type { StatisticsData, StatisticsFilters } from "@/types/statistics";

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
      high: { count: 10, percentage: 10 },
      medium: { count: 10, percentage: 10 },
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

describe("OrganizationInsights", () => {
  it("should not render when no insights are generated", () => {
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

    const { container } = render(
      <OrganizationInsights statistics={statistics} filters={baseFilters} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("should render insights when significant issues exist", () => {
    render(
      <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
    );

    expect(
      screen.getByText("Strategic Insights & Actions")
    ).toBeInTheDocument();
    expect(screen.getByText("Prototype")).toBeInTheDocument();
    expect(
      screen.getByText(/AI-powered strategic recommendations/)
    ).toBeInTheDocument();
  });

  it("should display insight with priority badge", () => {
    render(
      <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
    );

    // Should show priority badge
    const priorityBadges = screen.getAllByText(/HIGH|MEDIUM/i);
    expect(priorityBadges.length).toBeGreaterThan(0);
  });

  it("should display insight category", () => {
    render(
      <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
    );

    // Should show category badge
    const categoryBadges = screen.getAllByText(
      /Flag Patterns|Agent Performance|Recurring Issues|Score Trends/i
    );
    expect(categoryBadges.length).toBeGreaterThan(0);
  });

  it("should display impact metric when expanded", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
      </MemoryRouter>
    );

    // Verify component renders with header
    expect(
      screen.getByText("Strategic Insights & Actions")
    ).toBeInTheDocument();

    // Verify insight title is visible (collapsed state)
    expect(
      screen.getByText("Address High-Severity Flag Trend")
    ).toBeInTheDocument();

    // Find and click the expand button
    const expandButton = screen.getByLabelText(/expand insight details/i);
    await user.click(expandButton);

    // Wait for expanded content to appear - check for description text
    await waitFor(() => {
      // The description contains the call count and percentage
      const description = screen.queryByText(/10 calls.*10\.0%.*have high-severity flags/i);
      if (!description) {
        // Try alternative pattern
        expect(screen.getByText(/systemic issues requiring immediate attention/i)).toBeInTheDocument();
      }
    }, { timeout: 3000 });

    // Impact should be visible after expansion
    expect(screen.getByText(/Impact:/i)).toBeInTheDocument();
  });

  it("should display drill-through link when expanded", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
      </MemoryRouter>
    );

    // Verify component renders
    expect(
      screen.getByText("Strategic Insights & Actions")
    ).toBeInTheDocument();

    // Find and click the expand button
    const expandButton = screen.getByLabelText(/expand insight details/i);
    await user.click(expandButton);

    // Wait for expanded content
    await waitFor(() => {
      expect(screen.getByText(/calls.*have high-severity flags/i)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Should show drill-through button after expansion
    expect(screen.getByText(/View Related Calls/i)).toBeInTheDocument();
  });

  it("should handle multiple insights", () => {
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
      ],
      topIssues: [
        {
          issue: "Account Verification Missing",
          count: 15,
          percentage: 15,
        },
      ],
    };

    render(
      <OrganizationInsights statistics={statistics} filters={baseFilters} />
    );

    // Should show multiple insights (up to 3)
    const insights = screen.getAllByText(/Address|Focus|Monitor/i);
    expect(insights.length).toBeGreaterThan(0);
    expect(insights.length).toBeLessThanOrEqual(3);
  });

  it("should preserve filters in drill-through links", async () => {
    const user = userEvent.setup();
    const filters: StatisticsFilters = {
      dateFrom: "2024-01-01",
      dateTo: "2024-01-31",
      companyId: "1",
    };

    render(
      <MemoryRouter>
        <OrganizationInsights statistics={baseStatistics} filters={filters} />
      </MemoryRouter>
    );

    // Verify component renders
    expect(
      screen.getByText("Strategic Insights & Actions")
    ).toBeInTheDocument();

    // Find and click the expand button
    const expandButton = screen.getByLabelText(/expand insight details/i);
    await user.click(expandButton);

    // Wait for expanded content
    await waitFor(() => {
      expect(screen.getByText(/calls.*have high-severity flags/i)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Check that drill-through links contain filter params
    const drillThroughLink = screen.getByText(/View Related Calls/i);
    expect(drillThroughLink).toBeInTheDocument();
    const linkElement = drillThroughLink.closest("a");
    expect(linkElement?.getAttribute("href")).toContain("date_from");
  });

  it("should be accessible", () => {
    render(
      <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
    );

    // Check ARIA labels
    expect(
      screen.getByLabelText("Organization-level insights")
    ).toBeInTheDocument();
  });

  it("should show evidence when expanded", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <OrganizationInsights statistics={baseStatistics} filters={baseFilters} />
      </MemoryRouter>
    );

    // Verify component renders
    expect(
      screen.getByText("Strategic Insights & Actions")
    ).toBeInTheDocument();

    // Find and click the expand button
    const expandButton = screen.getByLabelText(/expand insight details/i);
    await user.click(expandButton);

    // Wait for expanded content
    await waitFor(() => {
      expect(screen.getByText(/systemic issues requiring immediate attention/i)).toBeInTheDocument();
    }, { timeout: 3000 });

    // Find "View evidence" summary
    const evidenceSummary = screen.getByText("View evidence");
    expect(evidenceSummary).toBeInTheDocument();

    // Click to expand evidence
    await user.click(evidenceSummary);

    // Should show evidence text - be more specific to avoid multiple matches
    await waitFor(() => {
      const evidenceText = screen.getByText(/Based on.*high-severity flags out of.*total calls/i);
      expect(evidenceText).toBeInTheDocument();
    });
  });
});

