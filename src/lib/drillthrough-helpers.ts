/**
 * Drill-through helpers
 * Utilities for navigating from Analytics to Calls Library with filters
 */

import type { StatisticsFilters } from "@/types/statistics";
import type { CallFilters } from "@/types/call";

function normalizeNumericValue(
  value: string | number | null | undefined
): number | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (typeof value === "number") {
    return Number.isNaN(value) ? undefined : value;
  }

  const trimmed = value.trim();
  if (trimmed === "") {
    return undefined;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? undefined : parsed;
}

/**
 * Convert StatisticsFilters to CallFilters format
 * StatisticsFilters uses camelCase (dateFrom, dateTo, companyId, etc.)
 * CallFilters uses snake_case for dates (date_from, date_to) but camelCase for IDs
 */
export function statisticsFiltersToCallFilters(
  statsFilters: StatisticsFilters,
  additionalFilters?: {
    flagLevel?: "high" | "medium" | "low";
    issueType?: string;
    scoreRange?: "excellent" | "good" | "needsImprovement" | "poor";
  }
): CallFilters {
  const callFilters: CallFilters = {
    page: 1,
    page_size: 20,
  };

  // Convert date filters (camelCase to snake_case)
  if (statsFilters.dateFrom) {
    callFilters.date_from = statsFilters.dateFrom;
  }
  if (statsFilters.dateTo) {
    callFilters.date_to = statsFilters.dateTo;
  }

  // Convert ID filters (keep as-is, but ensure number type for companyId/projectId)
  const companyId = normalizeNumericValue(statsFilters.companyId);
  if (companyId !== undefined) {
    callFilters.companyId = companyId;
  }

  const projectId = normalizeNumericValue(statsFilters.projectId);
  if (projectId !== undefined) {
    callFilters.projectId = projectId;
  }
  if (statsFilters.agentId) {
    callFilters.agentId = statsFilters.agentId;
  }

  // Add additional drill-through filters
  if (additionalFilters?.flagLevel) {
    callFilters.flagged = [additionalFilters.flagLevel];
  }

  // Note: issueType and scoreRange are not directly supported in CallFilters
  // They would need to be handled via search or other means
  // For now, we'll focus on the core filters

  return callFilters;
}

/**
 * Build URL with filters for navigation to Calls Library
 */
export function buildCallsLibraryUrl(
  filters: CallFilters,
  additionalParams?: {
    issueType?: string;
    scoreRange?: "excellent" | "good" | "needsImprovement" | "poor";
    scoreSource?: "ai" | "final" | "mixed";
  }
): string {
  const params = new URLSearchParams();

  if (filters.companyId) params.set("companyId", String(filters.companyId));
  if (filters.projectId) params.set("projectId", String(filters.projectId));
  if (filters.agentId) params.set("agentId", filters.agentId);
  if (filters.date_from) params.set("dateFrom", filters.date_from);
  if (filters.date_to) params.set("dateTo", filters.date_to);
  // Handle flagged array: append each value separately for URL params
  if (filters.flagged && filters.flagged.length > 0) {
    filters.flagged.forEach((flag) => {
      params.append("flagged", flag);
    });
  }
  if (filters.page) params.set("page", String(filters.page));
  if (filters.page_size) params.set("pageSize", String(filters.page_size));
  if (filters.sortBy) params.set("sortBy", filters.sortBy);
  if (filters.sortOrder) params.set("sortOrder", filters.sortOrder);

  // Add drill-through specific parameters (for future enhancement or search)
  if (additionalParams?.issueType) {
    params.set("issueType", additionalParams.issueType);
  }
  if (additionalParams?.scoreRange) {
    params.set("scoreRange", additionalParams.scoreRange);
  }
  // FR5: Pass score source context for drill-through coherence
  if (additionalParams?.scoreSource) {
    params.set("scoreSource", additionalParams.scoreSource);
  }

  const queryString = params.toString();
  return `/calls${queryString ? `?${queryString}` : ""}`;
}

/**
 * Parse URL parameters to CallFilters
 */
export function parseCallsLibraryUrlParams(
  searchParams: URLSearchParams
): CallFilters {
  const filters: CallFilters = {
    page: 1,
    page_size: 20,
  };

  const companyId = normalizeNumericValue(searchParams.get("companyId"));
  if (companyId !== undefined) {
    filters.companyId = companyId;
  }

  const projectId = normalizeNumericValue(searchParams.get("projectId"));
  if (projectId !== undefined) {
    filters.projectId = projectId;
  }

  const agentId = searchParams.get("agentId");
  if (agentId) {
    filters.agentId = agentId;
  }

  const dateFrom = searchParams.get("dateFrom");
  if (dateFrom) {
    filters.date_from = dateFrom;
  }

  const dateTo = searchParams.get("dateTo");
  if (dateTo) {
    filters.date_to = dateTo;
  }

  // Handle flagged array: URLSearchParams.getAll returns all values for the same key
  const flaggedValues = searchParams.getAll("flagged");
  if (flaggedValues.length > 0) {
    const validFlags = flaggedValues.filter((flag) =>
      ["high", "medium", "low"].includes(flag)
    ) as ("high" | "medium" | "low")[];
    if (validFlags.length > 0) {
      filters.flagged = validFlags;
    }
  }

  const page = normalizeNumericValue(searchParams.get("page"));
  if (page !== undefined) {
    filters.page = page;
  }

  const pageSize = normalizeNumericValue(searchParams.get("pageSize"));
  if (pageSize !== undefined) {
    filters.page_size = pageSize;
  }

  const sortBy = searchParams.get("sortBy");
  if (
    sortBy &&
    ["dateTime", "score", "flag", "company", "project", "agent"].includes(
      sortBy
    )
  ) {
    filters.sortBy = sortBy as CallFilters["sortBy"];
  }

  const sortOrder = searchParams.get("sortOrder");
  if (sortOrder && ["asc", "desc"].includes(sortOrder)) {
    filters.sortOrder = sortOrder as "asc" | "desc";
  }

  return filters;
}
