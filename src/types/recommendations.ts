/**
 * Type definitions for US23 (Coaching Recommendations) and US24 (Organization Insights)
 * Priority 3 "Joker" features - Prototype implementations
 */

/**
 * US23: Coaching Recommendation for individual calls
 */
export interface CoachingRecommendation {
  /** Unique identifier for the recommendation */
  id: string;
  /** Title of the recommendation (e.g., "Improve Account Verification") */
  title: string;
  /** Detailed actionable description */
  description: string;
  /** Priority level */
  priority: "high" | "medium" | "low";
  /** Category of the recommendation */
  category: "Compliance" | "Customer Experience" | "Process" | "Communication" | "Technical";
  /** Evidence explaining why this recommendation was generated */
  evidence: string;
  /** Specific fields/data points that triggered this recommendation */
  sourceFields: string[];
}

/**
 * US24: Organization-level Insight for strategic actions
 */
export interface OrganizationInsight {
  /** Unique identifier for the insight */
  id: string;
  /** Title of the insight (e.g., "Address High-Severity Flag Trend") */
  title: string;
  /** Strategic action description */
  description: string;
  /** Impact metric (e.g., "Affects 25% of calls") */
  impact: string;
  /** Transparent rule explaining how this insight was generated */
  evidence: string;
  /** Category of the insight */
  category: "Flag Patterns" | "Agent Performance" | "Recurring Issues" | "Score Trends";
  /** Priority level */
  priority: "high" | "medium" | "low";
  /** URL parameters for drill-through to Calls Library */
  drillthroughParams: Record<string, string>;
}

