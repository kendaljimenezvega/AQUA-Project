/**
 * US28: Cost Monitoring Calculation Utilities
 *
 * Functions for calculating cost estimates based on call statistics.
 * These are frontend-only calculations using mock rates.
 */

import type { StatisticsResponse } from "@/types/statistics";
import { COST_MONITORING_CONFIG } from "@/constants/cost-monitoring";

/**
 * Parameters for cost estimation
 */
export interface CostEstimateParams {
  totalCalls: number;
  averageDurationMinutes: number | null;
  ratePerMinute: number;
}

/**
 * Result of cost estimation calculation
 */
export interface CostEstimate {
  totalCalls: number;
  averageDurationMinutes: number | null;
  ratePerMinute: number;
  totalCost: number | null;
  isPlaceholder: boolean;
}

/**
 * Calculate average duration from statistics data
 *
 * Note: Statistics API doesn't currently provide duration data,
 * so this will return null and trigger placeholder mode.
 *
 * @param _statistics - Statistics response from API (currently unused)
 * @returns Average duration in minutes, or null if unavailable
 */
export function calculateAverageDuration(
  _statistics: StatisticsResponse
): number | null {
  // Statistics data doesn't include duration information
  // This function is prepared for future API enhancements
  // For now, return null to trigger placeholder mode

  // Future implementation could:
  // - Calculate from trendByDate if duration is added
  // - Fetch individual calls to calculate average
  // - Use aggregated duration data if API provides it

  return null;
}

/**
 * Calculate cost estimate based on call statistics
 *
 * Formula: Total Cost = Total Calls × Average Duration (minutes) × Rate per Minute
 *
 * @param params - Cost estimation parameters
 * @returns Cost estimate with breakdown
 */
export function calculateCostEstimate(
  params: CostEstimateParams
): CostEstimate {
  const { totalCalls, averageDurationMinutes, ratePerMinute } = params;

  // If duration is unavailable, use placeholder mode
  if (averageDurationMinutes === null) {
    return {
      totalCalls,
      averageDurationMinutes: null,
      ratePerMinute,
      totalCost: null,
      isPlaceholder: true,
    };
  }

  // Calculate total cost
  const totalCost = totalCalls * averageDurationMinutes * ratePerMinute;

  return {
    totalCalls,
    averageDurationMinutes,
    ratePerMinute,
    totalCost: Math.round(totalCost * 100) / 100, // Round to 2 decimal places
    isPlaceholder: false,
  };
}

/**
 * Calculate cost estimate from statistics response
 *
 * Convenience function that combines duration calculation and cost estimation.
 *
 * @param statistics - Statistics response from API
 * @returns Cost estimate with breakdown
 */
export function calculateCostFromStatistics(
  statistics: StatisticsResponse
): CostEstimate {
  const averageDuration = calculateAverageDuration(statistics);

  // Use default duration if calculation returns null (placeholder mode)
  const durationToUse =
    averageDuration ?? COST_MONITORING_CONFIG.DEFAULT_AVG_DURATION_MINUTES;
  const isPlaceholder = averageDuration === null;

  return calculateCostEstimate({
    totalCalls: statistics.data.totalCalls,
    averageDurationMinutes: isPlaceholder ? null : durationToUse,
    ratePerMinute: COST_MONITORING_CONFIG.RATE_PER_MINUTE,
  });
}
