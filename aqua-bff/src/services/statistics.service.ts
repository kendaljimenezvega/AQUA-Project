/**
 * Statistics Service
 * Handles server-side aggregation for statistics/reports
 */

import { jsonServerClient } from '../clients/json-server.client';
import * as referenceService from './reference.service';
import type { CallSummary, CallFilters } from '../types/api.types';
import type {
  StatisticsFilters,
  StatisticsResponse,
  DrillthroughFilters,
  DrillthroughResponse,
} from '../types/statistics.types';
import { logger } from '../utils/logger';

class StatisticsService {
  async getStatistics(filters: StatisticsFilters): Promise<StatisticsResponse> {
    // 1. Map filters to API format (camelCase to snake_case for dates)
    const apiFilters: CallFilters = {};

    if (filters.dateFrom) {
      apiFilters.date_from = filters.dateFrom;
    }
    if (filters.dateTo) {
      apiFilters.date_to = filters.dateTo;
    }
    if (filters.companyId) {
      apiFilters.companyId = Number(filters.companyId);
    }
    if (filters.projectId) {
      apiFilters.projectId = Number(filters.projectId);
    }

    // 2. Handle agentId filter - need to get agent name first
    let agentName: string | undefined;
    if (filters.agentId) {
      try {
        const agent = await jsonServerClient.getAgentById(filters.agentId);
        agentName = `${agent.firstname} ${agent.lastname}`.trim();
      } catch (error) {
        logger.warn({ err: error, agentId: filters.agentId }, 'Failed to fetch agent for filtering');
        // Continue without agent filter if lookup fails
      }
    }

    // 3. Fetch call summaries with filters
    const summaries = await jsonServerClient.getCallSummary(apiFilters);

    // 4. Filter by agentName if agentId was provided
    let filteredSummaries = summaries;
    if (agentName) {
      filteredSummaries = summaries.filter(s => s.agentName === agentName);
    }

    if (filteredSummaries.length === 0) {
      return this.emptyStatistics(filters);
    }

    // 5. Calculate aggregations
    const totalCalls = filteredSummaries.length;

    // Scores - FR5: Use Final score when present, otherwise AI score
    // CallSummary.scoreCard represents the score to use (may be Final if overridden)
    const scores = filteredSummaries.map(s => s.scoreCard);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    // FR5: Detect score source - for MVP, default to 'ai' since CallSummary only has scoreCard
    // In a full implementation, we would check Call objects for finalScore overrides
    const scoreSource: 'ai' | 'final' | 'mixed' = 'ai';

    // Flagged calls
    const flaggedCalls = filteredSummaries.filter(s => s.Flagged);
    const flaggedByLevel = this.calculateFlagLevels(filteredSummaries);

    // Top issues
    const topIssues = this.calculateTopIssues(filteredSummaries);

    // Score distribution
    const scoreDistribution = this.calculateScoreDistribution(filteredSummaries);

    // Trend by date
    const trendByDate = this.calculateTrendByDate(filteredSummaries);

    // By agent
    const byAgent = await this.calculateByAgent(filteredSummaries);

    // By company
    const byCompany = await this.calculateByCompany(filteredSummaries);

    return {
      data: {
        totalCalls,
        scores: {
          average: Math.round(avgScore * 10) / 10,
          source: scoreSource,
          min: Math.min(...scores),
          max: Math.max(...scores),
        },
        flaggedCalls: {
          total: flaggedCalls.length,
          percentage: Math.round((flaggedCalls.length / totalCalls) * 100 * 10) / 10,
          byLevel: flaggedByLevel,
        },
        topIssues,
        scoreDistribution,
        trendByDate,
        byAgent,
        byCompany,
      },
      meta: {
        filtersApplied: filters,
        dataPoints: totalCalls,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  private calculateFlagLevels(summaries: CallSummary[]) {
    const total = summaries.length;

    // Flag severity based on PRD rules
    const high = summaries.filter(s => s.scoreCard < 75 || this.hasCriticalIssue(s.Issues));
    const medium = summaries.filter(s => s.Flagged && s.scoreCard >= 75 && s.scoreCard < 100);
    const low = summaries.filter(s => !s.Flagged || s.scoreCard === 100);

    return {
      high: { count: high.length, percentage: this.pct(high.length, total) },
      medium: { count: medium.length, percentage: this.pct(medium.length, total) },
      low: { count: low.length, percentage: this.pct(low.length, total) },
    };
  }

  private hasCriticalIssue(issues: string[]): boolean {
    const criticalKeywords = ['abrupt', 'unresolved', 'verification failed', 'bad sentiment'];
    return issues.some(issue =>
      criticalKeywords.some(keyword => issue.toLowerCase().includes(keyword))
    );
  }

  private calculateTopIssues(summaries: CallSummary[], limit = 5) {
    const issueCount: Record<string, number> = {};

    summaries.forEach(s => {
      s.Issues.forEach(issue => {
        issueCount[issue] = (issueCount[issue] || 0) + 1;
      });
    });

    const total = summaries.length;
    return Object.entries(issueCount)
      .map(([issue, count]) => ({
        issue,
        count,
        percentage: this.pct(count, total),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  private calculateScoreDistribution(summaries: CallSummary[]) {
    const total = summaries.length;
    const excellent = summaries.filter(s => s.scoreCard >= 90);
    const good = summaries.filter(s => s.scoreCard >= 75 && s.scoreCard < 90);
    const needsImprovement = summaries.filter(s => s.scoreCard >= 50 && s.scoreCard < 75);
    const poor = summaries.filter(s => s.scoreCard < 50);

    return {
      excellent: { range: '90-100', count: excellent.length, percentage: this.pct(excellent.length, total) },
      good: { range: '75-89', count: good.length, percentage: this.pct(good.length, total) },
      needsImprovement: { range: '50-74', count: needsImprovement.length, percentage: this.pct(needsImprovement.length, total) },
      poor: { range: '0-49', count: poor.length, percentage: this.pct(poor.length, total) },
    };
  }

  private calculateTrendByDate(summaries: CallSummary[]) {
    const byDate: Record<string, CallSummary[]> = {};

    summaries.forEach(s => {
      const date = s.processDate.split('T')[0]; // Extract date part
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(s);
    });

    return Object.entries(byDate)
      .map(([date, calls]) => ({
        date,
        avgScore: Math.round(calls.reduce((sum, c) => sum + c.scoreCard, 0) / calls.length * 10) / 10,
        callCount: calls.length,
        flaggedCount: calls.filter(c => c.Flagged).length,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private async calculateByAgent(summaries: CallSummary[]) {
    const agents = await jsonServerClient.getAgents();
    const byAgent: Record<string, CallSummary[]> = {};

    summaries.forEach(s => {
      if (!byAgent[s.agentName]) byAgent[s.agentName] = [];
      byAgent[s.agentName].push(s);
    });

    return Object.entries(byAgent)
      .map(([agentName, calls]) => {
        // Find agent by name to get ID
        const agent = agents.find(a => {
          const fullName = `${a.firstname} ${a.lastname}`.trim();
          return fullName === agentName || a.firstname === agentName || a.lastname === agentName;
        });

        return {
          agentId: agent?.id || '',
          agentName,
          callCount: calls.length,
          avgScore: Math.round(calls.reduce((sum, c) => sum + c.scoreCard, 0) / calls.length * 10) / 10,
          flaggedCount: calls.filter(c => c.Flagged).length,
        };
      })
      .sort((a, b) => b.callCount - a.callCount);
  }

  private async calculateByCompany(summaries: CallSummary[]) {
    const companiesResponse = await referenceService.getCompanies();
    const companies = companiesResponse.data;
    const byCompany: Record<string, CallSummary[]> = {};

    summaries.forEach(s => {
      const companyId = s.companyId.toString();
      if (!byCompany[companyId]) byCompany[companyId] = [];
      byCompany[companyId].push(s);
    });

    return Object.entries(byCompany)
      .map(([companyId, calls]) => ({
        companyId,
        companyName: companies.find(c => c.id === companyId)?.name || `Company ${companyId}`,
        callCount: calls.length,
        avgScore: Math.round(calls.reduce((sum, c) => sum + c.scoreCard, 0) / calls.length * 10) / 10,
      }))
      .sort((a, b) => b.callCount - a.callCount);
  }

  private pct(value: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((value / total) * 100 * 10) / 10;
  }

  private emptyStatistics(filters: StatisticsFilters): StatisticsResponse {
    return {
      data: {
        totalCalls: 0,
        scores: { average: 0, source: 'ai', min: 0, max: 0 },
        flaggedCalls: {
          total: 0,
          percentage: 0,
          byLevel: {
            high: { count: 0, percentage: 0 },
            medium: { count: 0, percentage: 0 },
            low: { count: 0, percentage: 0 },
          },
        },
        topIssues: [],
        scoreDistribution: {
          excellent: { range: '90-100', count: 0, percentage: 0 },
          good: { range: '75-89', count: 0, percentage: 0 },
          needsImprovement: { range: '50-74', count: 0, percentage: 0 },
          poor: { range: '0-49', count: 0, percentage: 0 },
        },
        trendByDate: [],
        byAgent: [],
        byCompany: [],
      },
      meta: {
        filtersApplied: filters,
        dataPoints: 0,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  /**
   * Get drillthrough calls based on statistics filters + drill-down selection
   * Converts statistics filter context + drill-down selection into a calls list query
   */
  async getDrillthrough(filters: DrillthroughFilters): Promise<DrillthroughResponse> {
    // 1. Map base filters to API format (same as getStatistics)
    const apiFilters: CallFilters = {};

    if (filters.dateFrom) {
      apiFilters.date_from = filters.dateFrom;
    }
    if (filters.dateTo) {
      apiFilters.date_to = filters.dateTo;
    }
    if (filters.companyId) {
      apiFilters.companyId = Number(filters.companyId);
    }
    if (filters.projectId) {
      apiFilters.projectId = Number(filters.projectId);
    }

    // 2. Handle agentId filter - need to get agent name first
    let agentName: string | undefined;
    if (filters.agentId) {
      try {
        const agent = await jsonServerClient.getAgentById(filters.agentId);
        agentName = `${agent.firstname} ${agent.lastname}`.trim();
      } catch (error) {
        logger.warn({ err: error, agentId: filters.agentId }, 'Failed to fetch agent for filtering');
        // Continue without agent filter if lookup fails
      }
    }

    // 3. Fetch call summaries with base filters
    let summaries = await jsonServerClient.getCallSummary(apiFilters);

    // 4. Filter by agentName if agentId was provided
    if (agentName) {
      summaries = summaries.filter(s => s.agentName === agentName);
    }

    // 5. Apply drill-down filters
    if (filters.flagLevel) {
      summaries = this.filterByFlagLevel(summaries, filters.flagLevel);
    }

    if (filters.issueType) {
      summaries = summaries.filter(s =>
        s.Issues.some(issue => issue.toLowerCase().includes(filters.issueType!.toLowerCase()))
      );
    }

    if (filters.scoreRange) {
      summaries = this.filterByScoreRange(summaries, filters.scoreRange);
    }

    // 6. Build drill context description
    const drillContext = this.buildDrillContext(
      filters.flagLevel,
      filters.issueType,
      filters.scoreRange
    );

    return {
      data: summaries,
      meta: {
        drillContext,
        filters,
        count: summaries.length,
        generatedAt: new Date().toISOString(),
      },
    };
  }

  private filterByFlagLevel(summaries: CallSummary[], level: 'high' | 'medium' | 'low'): CallSummary[] {
    if (level === 'high') {
      return summaries.filter(s =>
        s.scoreCard < 75 || this.hasCriticalIssue(s.Issues)
      );
    }
    if (level === 'medium') {
      return summaries.filter(s =>
        s.Flagged && s.scoreCard >= 75 && s.scoreCard < 100
      );
    }
    // low: not flagged or score === 100
    return summaries.filter(s => !s.Flagged || s.scoreCard === 100);
  }

  private filterByScoreRange(summaries: CallSummary[], range: 'excellent' | 'good' | 'needsImprovement' | 'poor'): CallSummary[] {
    const ranges = {
      excellent: { min: 90, max: 100 },
      good: { min: 75, max: 89 },
      needsImprovement: { min: 50, max: 74 },
      poor: { min: 0, max: 49 },
    };

    const { min, max } = ranges[range];
    return summaries.filter(s => s.scoreCard >= min && s.scoreCard <= max);
  }

  private buildDrillContext(
    flagLevel?: string,
    issueType?: string,
    scoreRange?: string
  ): string {
    if (flagLevel) {
      return `${flagLevel.charAt(0).toUpperCase() + flagLevel.slice(1)} severity calls`;
    }
    if (issueType) {
      return `Calls with issue: ${issueType}`;
    }
    if (scoreRange) {
      const rangeLabels: Record<string, string> = {
        excellent: 'Excellent',
        good: 'Good',
        needsImprovement: 'Needs Improvement',
        poor: 'Poor',
      };
      return `${rangeLabels[scoreRange] || scoreRange} scoring calls`;
    }
    return 'All matching calls';
  }
}

export const statisticsService = new StatisticsService();

