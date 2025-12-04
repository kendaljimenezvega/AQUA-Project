/**
 * Statistics Types
 * Type definitions for statistics/reports endpoint
 */

export interface StatisticsFilters {
  dateFrom?: string;
  dateTo?: string;
  companyId?: string;
  projectId?: string;
  agentId?: string;
}

export interface StatisticsScores {
  average: number;
  source: 'ai' | 'final' | 'mixed';
  min: number;
  max: number;
}

export interface FlaggedCallsByLevel {
  high: { count: number; percentage: number };
  medium: { count: number; percentage: number };
  low: { count: number; percentage: number };
}

export interface FlaggedCalls {
  total: number;
  percentage: number;
  byLevel: FlaggedCallsByLevel;
}

export interface TopIssue {
  issue: string;
  count: number;
  percentage: number;
}

export interface ScoreDistributionCategory {
  range: string;
  count: number;
  percentage: number;
}

export interface ScoreDistribution {
  excellent: ScoreDistributionCategory;
  good: ScoreDistributionCategory;
  needsImprovement: ScoreDistributionCategory;
  poor: ScoreDistributionCategory;
}

export interface TrendByDate {
  date: string;
  avgScore: number;
  callCount: number;
  flaggedCount: number;
}

export interface StatisticsByAgent {
  agentId: string;
  agentName: string;
  callCount: number;
  avgScore: number;
  flaggedCount: number;
}

export interface StatisticsByCompany {
  companyId: string;
  companyName: string;
  callCount: number;
  avgScore: number;
}

export interface StatisticsData {
  totalCalls: number;
  scores: StatisticsScores;
  flaggedCalls: FlaggedCalls;
  topIssues: TopIssue[];
  scoreDistribution: ScoreDistribution;
  trendByDate: TrendByDate[];
  byAgent: StatisticsByAgent[];
  byCompany: StatisticsByCompany[];
}

export interface StatisticsResponse {
  data: StatisticsData;
  meta: {
    filtersApplied: StatisticsFilters;
    dataPoints: number;
    generatedAt: string;
  };
}

export interface DrillthroughFilters extends StatisticsFilters {
  flagLevel?: 'high' | 'medium' | 'low';
  issueType?: string;
  scoreRange?: 'excellent' | 'good' | 'needsImprovement' | 'poor';
}

export interface DrillthroughResponse {
  data: unknown[]; // CallSummary[] - using unknown to avoid circular dependency
  meta: {
    drillContext: string;
    filters: DrillthroughFilters;
    count: number;
    generatedAt: string;
  };
}

