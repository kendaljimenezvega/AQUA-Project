/**
 * US28: Cost Monitoring Configuration
 *
 * Constants for cost estimation calculations.
 * These are mock values for prototype demonstration only.
 */

export const COST_MONITORING_CONFIG = {
  /**
   * Rate per minute for call analysis (in USD)
   * This is a mock value for demonstration purposes only.
   */
  RATE_PER_MINUTE: 0.1, // $0.10 per minute

  /**
   * Default average duration in minutes (mock fallback)
   * Used when actual duration data is unavailable from statistics.
   */
  DEFAULT_AVG_DURATION_MINUTES: 3.5, // 3.5 minutes average
} as const;
