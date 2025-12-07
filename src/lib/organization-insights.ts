/**
 * US24: Organization-level Suggestive Actions Engine
 *
 * Generates 1-3 strategic insights based on aggregated statistics:
 * - Flag patterns (high-severity trends)
 * - Agent performance gaps
 * - Recurring issues
 * - Score trends
 *
 * This is a PROTOTYPE implementation - client-side aggregation only.
 * No backend writes, no persistence.
 */

import type { StatisticsData, StatisticsFilters } from "@/types/statistics";
import type { OrganizationInsight } from "@/types/recommendations";

/**
 * Generate organization-level insights from statistics
 * Returns 1-3 insights prioritized by impact
 */
export function generateOrganizationInsights(
  statistics: StatisticsData,
  filters: StatisticsFilters
): OrganizationInsight[] {
  const insights: OrganizationInsight[] = [];

  // 1. Check for high-severity flag patterns
  const highFlagCount = statistics.flaggedCalls.byLevel.high.count;
  const highFlagPercentage = statistics.flaggedCalls.byLevel.high.percentage;

  if (highFlagCount > 0 && highFlagPercentage >= 5) {
    // Threshold: 5% or more calls have high-severity flags
    insights.push({
      id: "insight-high-flags",
      title: "Address High-Severity Flag Trend",
      description: `${highFlagCount} calls (${highFlagPercentage.toFixed(1)}%) have high-severity flags. This indicates systemic issues requiring immediate attention. Consider targeted training or process improvements.`,
      impact: `Affects ${highFlagPercentage.toFixed(1)}% of calls (${highFlagCount} total)`,
      evidence: `Based on ${highFlagCount} high-severity flags out of ${statistics.totalCalls} total calls (${highFlagPercentage.toFixed(1)}% threshold: ≥5%)`,
      category: "Flag Patterns",
      priority: highFlagPercentage >= 10 ? "high" : "medium",
      drillthroughParams: {
        flagged: "high",
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(filters.companyId && { companyId: filters.companyId.toString() }),
        ...(filters.projectId && { projectId: filters.projectId.toString() }),
      },
    });
  }

  // 2. Check for underperforming agents
  const underperformingAgents = statistics.byAgent.filter(
    (agent) => agent.avgScore < 75 && agent.callCount >= 3
  );

  if (underperformingAgents.length > 0) {
    // Sort by worst performance first
    const worstAgent = underperformingAgents.sort(
      (a, b) => a.avgScore - b.avgScore
    )[0];

    const totalUnderperformingCalls = underperformingAgents.reduce(
      (sum, agent) => sum + agent.callCount,
      0
    );
    const percentage = (totalUnderperformingCalls / statistics.totalCalls) * 100;

    insights.push({
      id: "insight-agent-performance",
      title: "Focus on Underperforming Agents",
      description: `${underperformingAgents.length} agent(s) have average scores below 75% with 3+ calls. Top priority: ${worstAgent.agentName} (${worstAgent.avgScore.toFixed(1)}% avg, ${worstAgent.callCount} calls). Provide targeted coaching and support.`,
      impact: `Affects ${totalUnderperformingCalls} calls (${percentage.toFixed(1)}% of total)`,
      evidence: `Based on ${underperformingAgents.length} agent(s) with avg score <75% and ≥3 calls. Worst: ${worstAgent.agentName} (${worstAgent.avgScore.toFixed(1)}%)`,
      category: "Agent Performance",
      priority: worstAgent.avgScore < 60 ? "high" : "medium",
      drillthroughParams: {
        agentId: worstAgent.agentId,
        scoreMax: "75",
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(filters.companyId && { companyId: filters.companyId.toString() }),
        ...(filters.projectId && { projectId: filters.projectId.toString() }),
      },
    });
  }

  // 3. Check for top recurring issues
  if (statistics.topIssues.length > 0) {
    const topIssue = statistics.topIssues[0];

    // Only create insight if issue affects significant percentage
    if (topIssue.percentage >= 10) {
      insights.push({
        id: "insight-recurring-issue",
        title: "Address Top Recurring Issue",
        description: `"${topIssue.issue}" appears in ${topIssue.count} calls (${topIssue.percentage.toFixed(1)}%). This recurring pattern suggests a systemic problem. Investigate root causes and implement preventive measures.`,
        impact: `Affects ${topIssue.percentage.toFixed(1)}% of calls (${topIssue.count} total)`,
        evidence: `Based on top issue analysis: "${topIssue.issue}" appears ${topIssue.count} times (${topIssue.percentage.toFixed(1)}% threshold: ≥10%)`,
        category: "Recurring Issues",
        priority: topIssue.percentage >= 20 ? "high" : "medium",
        drillthroughParams: {
          issueType: topIssue.issue,
          ...(filters.dateFrom && { date_from: filters.dateFrom }),
          ...(filters.dateTo && { date_to: filters.dateTo }),
          ...(filters.companyId && { companyId: filters.companyId.toString() }),
          ...(filters.projectId && { projectId: filters.projectId.toString() }),
        },
      });
    }
  }

  // 4. Check for score trends (declining average)
  if (statistics.trendByDate.length >= 2) {
    const sortedTrends = [...statistics.trendByDate].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const firstHalf = sortedTrends.slice(0, Math.ceil(sortedTrends.length / 2));
    const secondHalf = sortedTrends.slice(Math.ceil(sortedTrends.length / 2));

    const firstAvg = firstHalf.reduce((sum, t) => sum + t.avgScore, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, t) => sum + t.avgScore, 0) / secondHalf.length;
    const decline = firstAvg - secondAvg;

    if (decline >= 5) {
      // Significant decline (5+ points)
      insights.push({
        id: "insight-score-decline",
        title: "Monitor Declining Score Trend",
        description: `Average scores have declined by ${decline.toFixed(1)} points over the selected period (from ${firstAvg.toFixed(1)}% to ${secondAvg.toFixed(1)}%). Investigate recent changes and reinforce quality standards.`,
        impact: `Score decline of ${decline.toFixed(1)} points across ${statistics.totalCalls} calls`,
        evidence: `Based on trend analysis: Average score declined from ${firstAvg.toFixed(1)}% (first half) to ${secondAvg.toFixed(1)}% (second half) = ${decline.toFixed(1)} point decline (threshold: ≥5 points)`,
        category: "Score Trends",
        priority: decline >= 10 ? "high" : "medium",
        drillthroughParams: {
          scoreMax: secondAvg.toFixed(0),
          ...(filters.dateFrom && { date_from: filters.dateFrom }),
          ...(filters.dateTo && { date_to: filters.dateTo }),
          ...(filters.companyId && { companyId: filters.companyId.toString() }),
          ...(filters.projectId && { projectId: filters.projectId.toString() }),
        },
      });
    }
  }

  // 5. Check for poor score distribution
  const poorScoreCount = statistics.scoreDistribution.poor.count;
  const poorScorePercentage = statistics.scoreDistribution.poor.percentage;

  if (poorScoreCount > 0 && poorScorePercentage >= 10 && insights.length < 3) {
    insights.push({
      id: "insight-poor-scores",
      title: "Address Poor Performance Calls",
      description: `${poorScoreCount} calls (${poorScorePercentage.toFixed(1)}%) scored below 50%. These require immediate review and intervention. Identify common patterns and provide urgent coaching.`,
      impact: `Affects ${poorScorePercentage.toFixed(1)}% of calls (${poorScoreCount} total)`,
      evidence: `Based on score distribution: ${poorScoreCount} calls in "poor" range (0-49%) = ${poorScorePercentage.toFixed(1)}% (threshold: ≥10%)`,
      category: "Score Trends",
      priority: "high",
      drillthroughParams: {
        scoreMax: "49",
        ...(filters.dateFrom && { date_from: filters.dateFrom }),
        ...(filters.dateTo && { date_to: filters.dateTo }),
        ...(filters.companyId && { companyId: filters.companyId.toString() }),
        ...(filters.projectId && { projectId: filters.projectId.toString() }),
      },
    });
  }

  // Sort by priority (high > medium > low) and limit to top 3
  const priorityOrder = { high: 3, medium: 2, low: 1 };
  return insights
    .sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
    .slice(0, 3);
}

/**
 * Generate drill-through URL for Calls Library
 */
export function generateDrillthroughUrl(
  basePath: string,
  params: Record<string, string>
): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return `${basePath}${queryString ? `?${queryString}` : ""}`;
}

