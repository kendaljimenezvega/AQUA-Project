/**
 * Statistics Export Utilities
 * Frontend-only export functionality for statistics data
 */

import type { StatisticsResponse, StatisticsFilters } from '@/types/statistics';

/**
 * Escape CSV field value (handles quotes, commas, newlines)
 */
function escapeCSVField(value: string): string {
  // If value contains comma, quote, or newline, wrap in quotes and escape internal quotes
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Generate filename with filter context
 */
export function generateExportFilename(
  filters: StatisticsFilters,
  format: 'csv' | 'json'
): string {
  const parts: string[] = ['statistics'];

  // Add date range
  if (filters.dateFrom && filters.dateTo) {
    parts.push(`${filters.dateFrom}_to_${filters.dateTo}`);
  } else if (filters.dateFrom) {
    parts.push(`from_${filters.dateFrom}`);
  } else if (filters.dateTo) {
    parts.push(`to_${filters.dateTo}`);
  } else {
    parts.push('all-dates');
  }

  // Add company filter
  if (filters.companyId) {
    parts.push(`company-${filters.companyId}`);
  }

  // Add project filter
  if (filters.projectId) {
    parts.push(`project-${filters.projectId}`);
  }

  // Add agent filter
  if (filters.agentId) {
    parts.push(`agent-${filters.agentId}`);
  }

  return `${parts.join('_')}.${format}`;
}

/**
 * Convert statistics data to CSV format
 */
export function exportStatisticsToCSV(
  statistics: StatisticsResponse,
  filters: StatisticsFilters
): string {
  const lines: string[] = [];

  // Add metadata section
  lines.push('AQUA Statistics Export');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push(`Filters Applied:`);
  if (filters.dateFrom) lines.push(`  Date From: ${filters.dateFrom}`);
  if (filters.dateTo) lines.push(`  Date To: ${filters.dateTo}`);
  if (filters.companyId) lines.push(`  Company ID: ${filters.companyId}`);
  if (filters.projectId) lines.push(`  Project ID: ${filters.projectId}`);
  if (filters.agentId) lines.push(`  Agent ID: ${filters.agentId}`);
  lines.push('');

  // Summary KPIs
  lines.push('SUMMARY KPIs');
  lines.push('Metric,Value');
  lines.push(`Total Calls,${statistics.data.totalCalls}`);
  lines.push(`Average Score,${statistics.data.scores.average.toFixed(2)}%`);
  lines.push(`Score Source,${statistics.data.scores.source}`);
  lines.push(`Min Score,${statistics.data.scores.min}`);
  lines.push(`Max Score,${statistics.data.scores.max}`);
  lines.push(`Flagged Calls Total,${statistics.data.flaggedCalls.total}`);
  lines.push(`Flagged Calls Percentage,${statistics.data.flaggedCalls.percentage.toFixed(2)}%`);
  lines.push('');

  // Flagged Calls by Level
  lines.push('FLAGGED CALLS BY SEVERITY');
  lines.push('Level,Count,Percentage');
  lines.push(`High,${statistics.data.flaggedCalls.byLevel.high.count},${statistics.data.flaggedCalls.byLevel.high.percentage.toFixed(2)}%`);
  lines.push(`Medium,${statistics.data.flaggedCalls.byLevel.medium.count},${statistics.data.flaggedCalls.byLevel.medium.percentage.toFixed(2)}%`);
  lines.push(`Low,${statistics.data.flaggedCalls.byLevel.low.count},${statistics.data.flaggedCalls.byLevel.low.percentage.toFixed(2)}%`);
  lines.push('');

  // Top Issues
  if (statistics.data.topIssues.length > 0) {
    lines.push('TOP RECURRING ISSUES');
    lines.push('Issue,Count,Percentage');
    statistics.data.topIssues.forEach((issue) => {
      lines.push(`${escapeCSVField(issue.issue)},${issue.count},${issue.percentage.toFixed(2)}%`);
    });
    lines.push('');
  }

  // Score Distribution
  lines.push('SCORE DISTRIBUTION');
  lines.push('Category,Range,Count,Percentage');
  lines.push(`Excellent,${statistics.data.scoreDistribution.excellent.range},${statistics.data.scoreDistribution.excellent.count},${statistics.data.scoreDistribution.excellent.percentage.toFixed(2)}%`);
  lines.push(`Good,${statistics.data.scoreDistribution.good.range},${statistics.data.scoreDistribution.good.count},${statistics.data.scoreDistribution.good.percentage.toFixed(2)}%`);
  lines.push(`Needs Improvement,${statistics.data.scoreDistribution.needsImprovement.range},${statistics.data.scoreDistribution.needsImprovement.count},${statistics.data.scoreDistribution.needsImprovement.percentage.toFixed(2)}%`);
  lines.push(`Poor,${statistics.data.scoreDistribution.poor.range},${statistics.data.scoreDistribution.poor.count},${statistics.data.scoreDistribution.poor.percentage.toFixed(2)}%`);
  lines.push('');

  // Statistics by Agent
  if (statistics.data.byAgent.length > 0) {
    lines.push('STATISTICS BY AGENT');
    lines.push('Agent ID,Agent Name,Call Count,Average Score,Flagged Count');
    statistics.data.byAgent.forEach((agent) => {
      lines.push(`${agent.agentId},${escapeCSVField(agent.agentName)},${agent.callCount},${agent.avgScore.toFixed(2)},${agent.flaggedCount}`);
    });
    lines.push('');
  }

  // Statistics by Company
  if (statistics.data.byCompany.length > 0) {
    lines.push('STATISTICS BY COMPANY');
    lines.push('Company ID,Company Name,Call Count,Average Score');
    statistics.data.byCompany.forEach((company) => {
      lines.push(`${company.companyId},${escapeCSVField(company.companyName)},${company.callCount},${company.avgScore.toFixed(2)}`);
    });
    lines.push('');
  }

  // Trend by Date
  if (statistics.data.trendByDate.length > 0) {
    lines.push('TREND BY DATE');
    lines.push('Date,Average Score,Call Count,Flagged Count');
    statistics.data.trendByDate.forEach((trend) => {
      lines.push(`${trend.date},${trend.avgScore.toFixed(2)},${trend.callCount},${trend.flaggedCount}`);
    });
  }

  return lines.join('\n');
}

/**
 * Convert statistics data to JSON format
 */
export function exportStatisticsToJSON(
  statistics: StatisticsResponse,
  filters: StatisticsFilters
): object {
  return {
    exportMetadata: {
      format: 'AQUA Statistics Export',
      version: '1.0',
      generatedAt: new Date().toISOString(),
      filtersApplied: filters,
    },
    statistics: statistics.data,
    meta: statistics.meta,
  };
}

/**
 * Download file using browser APIs
 */
export function downloadFile(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export statistics as CSV
 */
export function exportAsCSV(
  statistics: StatisticsResponse,
  filters: StatisticsFilters
): void {
  const csvContent = exportStatisticsToCSV(statistics, filters);
  const filename = generateExportFilename(filters, 'csv');
  downloadFile(csvContent, filename, 'text/csv;charset=utf-8;');
}

/**
 * Export statistics as JSON
 */
export function exportAsJSON(
  statistics: StatisticsResponse,
  filters: StatisticsFilters
): void {
  const jsonData = exportStatisticsToJSON(statistics, filters);
  const jsonContent = JSON.stringify(jsonData, null, 2);
  const filename = generateExportFilename(filters, 'json');
  downloadFile(jsonContent, filename, 'application/json;charset=utf-8;');
}

