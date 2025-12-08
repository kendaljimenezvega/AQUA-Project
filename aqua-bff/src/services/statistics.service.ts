/**
 * Statistics Service
 * Handles server-side aggregation for statistics/reports
 */

import { jsonServerClient } from '../clients/json-server.client';
import * as referenceService from './reference.service';
import type { Call, CallSummary, CallFilters } from '../types/api.types';
import type {
  StatisticsFilters,
  StatisticsResponse,
  DrillthroughFilters,
  DrillthroughResponse,
} from '../types/statistics.types';
import { logger } from '../utils/logger';
import { calculateAiScore } from './calls.service';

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

    // 5. Fetch Call objects to check for Final score overrides
    // Get callIds from summaries to fetch corresponding Call objects
    const callIds = filteredSummaries.map(s => s.callId);
    let calls: Call[] = [];
    try {
      // Fetch calls by callId - we'll need to fetch them individually or in batches
      // For now, fetch all calls and filter by callId
      const allCalls = await jsonServerClient.getCalls(apiFilters);
      // Filter to only calls that match our summaries
      calls = allCalls.filter(call => callIds.includes(call.callId));
    } catch (error) {
      logger.warn({ err: error }, 'Failed to fetch Call objects for score source detection, using summaries only');
      // Continue with summaries only if calls fetch fails
    }

    // 6. Calculate aggregations with Final score detection
    const totalCalls = filteredSummaries.length;

    // Create a map of callId -> Call for quick lookup
    const callsMap = new Map<string, Call>();
    calls.forEach(call => {
      callsMap.set(call.callId, call);
    });

    // FR5: Detect score source and calculate scores using Final when present
    const { scores, scoreSource } = this.calculateScoresWithSource(filteredSummaries, callsMap);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

    // Flagged calls
    const flaggedCalls = filteredSummaries.filter(s => s.Flagged);
    const flaggedByLevel = this.calculateFlagLevels(filteredSummaries, callsMap);

    // Top issues
    const topIssues = this.calculateTopIssues(filteredSummaries);

    // Score distribution
    const scoreDistribution = this.calculateScoreDistribution(filteredSummaries, callsMap);

    // Trend by date
    const trendByDate = this.calculateTrendByDate(filteredSummaries, callsMap);

    // By agent
    const byAgent = await this.calculateByAgent(filteredSummaries, callsMap);

    // By company
    const byCompany = await this.calculateByCompany(filteredSummaries, callsMap);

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

  private calculateFlagLevels(summaries: CallSummary[], callsMap?: Map<string, Call>) {
    const total = summaries.length;

    const resolveScore = (summary: CallSummary) => {
      if (callsMap) {
        const call = callsMap.get(summary.callId);
        if (call) {
          const aiScore = calculateAiScore(call);
          const callWithOverride = call as Call & { finalScore?: number };
          const finalScore = callWithOverride.finalScore;
          if (finalScore !== undefined && finalScore !== null && finalScore !== aiScore) {
            return finalScore;
          }
          return aiScore;
        }
      }
      return summary.scoreCard;
    };

    // Flag severity based on PRD rules
    const high = summaries.filter(s => resolveScore(s) < 75 || this.hasCriticalIssue(s.Issues));
    const medium = summaries.filter(s => {
      const score = resolveScore(s);
      return s.Flagged && score >= 75 && score < 100;
    });
    const low = summaries.filter(s => {
      const score = resolveScore(s);
      return !s.Flagged || score === 100;
    });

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

  private calculateScoreDistribution(summaries: CallSummary[], callsMap?: Map<string, Call>) {
    const total = summaries.length;
    const resolveScore = (summary: CallSummary) => {
      if (callsMap) {
        const call = callsMap.get(summary.callId);
        if (call) {
          const aiScore = calculateAiScore(call);
          const callWithOverride = call as Call & { finalScore?: number };
          const finalScore = callWithOverride.finalScore;
          if (finalScore !== undefined && finalScore !== null && finalScore !== aiScore) {
            return finalScore;
          }
          return aiScore;
        }
      }
      return summary.scoreCard;
    };

    const buckets = summaries.reduce(
      (acc, summary) => {
        const score = resolveScore(summary);
        if (score >= 90) {
          acc.excellent += 1;
        } else if (score >= 75) {
          acc.good += 1;
        } else if (score >= 50) {
          acc.needsImprovement += 1;
        } else {
          acc.poor += 1;
        }
        return acc;
      },
      { excellent: 0, good: 0, needsImprovement: 0, poor: 0 }
    );

    return {
      excellent: { range: '90-100', count: buckets.excellent, percentage: this.pct(buckets.excellent, total) },
      good: { range: '75-89', count: buckets.good, percentage: this.pct(buckets.good, total) },
      needsImprovement: { range: '50-74', count: buckets.needsImprovement, percentage: this.pct(buckets.needsImprovement, total) },
      poor: { range: '0-49', count: buckets.poor, percentage: this.pct(buckets.poor, total) },
    };
  }

  private calculateTrendByDate(summaries: CallSummary[], callsMap?: Map<string, Call>) {
    const byDate: Record<string, CallSummary[]> = {};

    summaries.forEach(s => {
      const date = s.processDate.split('T')[0]; // Extract date part
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(s);
    });

    return Object.entries(byDate)
      .map(([date, calls]) => {
        // Calculate average using Final scores when available
        const scores = calls.map(c => {
          if (callsMap) {
            const call = callsMap.get(c.callId);
            if (call) {
              const aiScore = calculateAiScore(call);
              const callWithOverride = call as Call & { finalScore?: number };
              const finalScore = callWithOverride.finalScore;
              return (finalScore !== undefined && finalScore !== null && finalScore !== aiScore)
                ? finalScore
                : aiScore;
            }
          }
          return c.scoreCard;
        });
        return {
          date,
          avgScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 10) / 10,
          callCount: calls.length,
          flaggedCount: calls.filter(c => c.Flagged).length,
        };
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private async calculateByAgent(summaries: CallSummary[], callsMap?: Map<string, Call>) {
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

        // Calculate average using Final scores when available
        const scores = calls.map(c => {
          if (callsMap) {
            const call = callsMap.get(c.callId);
            if (call) {
              const aiScore = calculateAiScore(call);
              const callWithOverride = call as Call & { finalScore?: number };
              const finalScore = callWithOverride.finalScore;
              return (finalScore !== undefined && finalScore !== null && finalScore !== aiScore)
                ? finalScore
                : aiScore;
            }
          }
          return c.scoreCard;
        });

        return {
          agentId: agent?.id || '',
          agentName,
          callCount: calls.length,
          avgScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 10) / 10,
          flaggedCount: calls.filter(c => c.Flagged).length,
        };
      })
      .sort((a, b) => b.callCount - a.callCount);
  }

  private async calculateByCompany(summaries: CallSummary[], callsMap?: Map<string, Call>) {
    const companiesResponse = await referenceService.getCompanies();
    const companies = companiesResponse.data;
    const byCompany: Record<string, CallSummary[]> = {};

    summaries.forEach(s => {
      const companyId = s.companyId.toString();
      if (!byCompany[companyId]) byCompany[companyId] = [];
      byCompany[companyId].push(s);
    });

    return Object.entries(byCompany)
      .map(([companyId, calls]) => {
        // Calculate average using Final scores when available
        const scores = calls.map(c => {
          if (callsMap) {
            const call = callsMap.get(c.callId);
            if (call) {
              const aiScore = calculateAiScore(call);
              const callWithOverride = call as Call & { finalScore?: number };
              const finalScore = callWithOverride.finalScore;
              return (finalScore !== undefined && finalScore !== null && finalScore !== aiScore)
                ? finalScore
                : aiScore;
            }
          }
          return c.scoreCard;
        });
        return {
          companyId,
          companyName: companies.find(c => c.id === companyId)?.name || `Company ${companyId}`,
          callCount: calls.length,
          avgScore: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length * 10) / 10,
        };
      })
      .sort((a, b) => b.callCount - a.callCount);
  }

  /**
   * Calculate scores with Final score detection
   * FR5: Use Final score when present, otherwise AI score
   * Returns both the scores array and the detected source
   */
  private calculateScoresWithSource(
    summaries: CallSummary[],
    callsMap: Map<string, Call>
  ): { scores: number[]; scoreSource: 'ai' | 'final' | 'mixed' } {
    const scores: number[] = [];
    let hasFinalScores = false;
    let hasAiScores = false;

    summaries.forEach(summary => {
      const call = callsMap.get(summary.callId);

      if (call) {
        // Calculate AI score from call's scoreCard
        const aiScore = calculateAiScore(call);

        // Check if call has a Final score override
        // finalScore and scoreOverride are added via PATCH when override happens
        const callWithOverride = call as Call & { finalScore?: number; scoreOverride?: unknown };
        const finalScore = callWithOverride.finalScore;

        if (finalScore !== undefined && finalScore !== null && finalScore !== aiScore) {
          // Final score override exists and differs from AI score
          scores.push(finalScore);
          hasFinalScores = true;
        } else {
          // Use AI score (either no override or override equals AI score)
          scores.push(aiScore);
          hasAiScores = true;
        }
      } else {
        // No Call object found, use CallSummary.scoreCard (which is the score to use)
        scores.push(summary.scoreCard);
        // Assume it's AI score if we don't have the Call object to verify
        hasAiScores = true;
      }
    });

    // Determine source based on what we found
    let scoreSource: 'ai' | 'final' | 'mixed';
    if (hasFinalScores && hasAiScores) {
      scoreSource = 'mixed';
    } else if (hasFinalScores) {
      scoreSource = 'final';
    } else {
      scoreSource = 'ai';
    }

    return { scores, scoreSource };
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

