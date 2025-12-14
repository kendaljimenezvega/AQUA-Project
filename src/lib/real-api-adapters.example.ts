/**
 * Real API Adapters Example
 *
 * This file contains adapters to transform real backend API responses
 * to match the frontend's expected data structures.
 *
 * Use this if the real backend API response format differs from the mock API.
 * If formats match, you may not need adapters.
 *
 * Copy this to real-api-adapters.ts and implement based on your real backend.
 */

import type {
  Call,
  CallsResponse,
  CallSummary,
  StatisticsResponse,
} from "@/types";

/**
 * Transform real API call response to frontend Call type
 * Update field mappings based on your real backend response
 */
export function adaptRealApiCall(realCall: unknown): Call {
  const call = realCall as Record<string, unknown>;

  return {
    id: call.id as string,
    callId: call.callId as string,
    transactionId: call.transactionId as string,
    agentName: call.agentName as string,
    processDate: call.processDate as string,

    // Scores - adapt if field names differ
    scores: {
      aiScore: (call.scores as { aiScore?: number })?.aiScore ?? 0,
      finalScore: (call.scores as { finalScore?: number })?.finalScore,
      confidence: (call.scores as { confidence?: number })?.confidence ?? 0,
    },

    // Flags - adapt if structure differs
    flags: Array.isArray(call.flags)
      ? (
          call.flags as Array<{
            code: string;
            severity: string;
            description: string;
          }>
        ).map((flag) => ({
          code: flag.code,
          severity: flag.severity as "high" | "medium" | "low",
          description: flag.description,
        }))
      : [],

    // Anomaly - adapt if structure differs
    anomaly: call.anomaly
      ? {
          flag: (call.anomaly as { flag: string }).flag as
            | "Green"
            | "Yellow"
            | "Red",
          justification: Array.isArray(
            (call.anomaly as { justification?: unknown }).justification
          )
            ? (call.anomaly as { justification: string[] }).justification
            : [],
        }
      : { flag: "Green", justification: [] },

    // Add other fields as needed
    // Adapt field names if they differ in real API
  } as Call;
}

/**
 * Transform real API calls list response
 * Note: CallsResponse is just Call[] (array of calls)
 * If your real API returns { data: Call[], meta: {...} }, extract the data array
 */
export function adaptRealApiCallsList(realResponse: unknown): CallsResponse {
  const response = realResponse as Record<string, unknown>;

  // If real API uses different structure, transform here
  // Example: real API might use 'items' instead of 'data'
  // Or might return { data: Call[], meta: {...} } - extract just the data array
  const data = (response.data || response.items || response || []) as unknown[];

  // If response is already an array, use it directly
  if (Array.isArray(realResponse)) {
    return realResponse.map(adaptRealApiCall) as CallsResponse;
  }

  // Otherwise, extract array from response object
  return data.map(adaptRealApiCall) as CallsResponse;
}

/**
 * Transform real API call summary response
 */
export function adaptRealApiCallSummary(realSummary: unknown): CallSummary {
  const summary = realSummary as Record<string, unknown>;

  return {
    // Adapt fields based on real API structure
    transactionId: (summary.transactionId as string) || "",
    callId: (summary.callId as string) || "",
    companyId: (summary.companyId as number) || 0,
    projectId: (summary.projectId as number) || 0,
    audioName: (summary.audioName as string) || "",
    processDate: (summary.processDate as string) || new Date().toISOString(),
    agentName: (summary.agentName as string) || "",
    scoreCard: (summary.scoreCard as number) || 0,
    Flagged: (summary.Flagged as boolean) || false,
    Issues: Array.isArray(summary.Issues) ? (summary.Issues as string[]) : [],
    id: (summary.id as string) || "",
  } as CallSummary;
}

/**
 * Transform real API statistics response
 */
export function adaptRealApiStatistics(realStats: unknown): StatisticsResponse {
  const stats = realStats as Record<string, unknown>;

  // Transform to match StatisticsResponse structure with data and meta
  return {
    data: {
      totalCalls: (stats.totalCalls as number) || 0,
      scores: {
        average: (stats.averageScore as number) || 0,
        source: "ai" as const,
        min: 0,
        max: 100,
      },
      flaggedCalls: {
        total: (stats.flaggedCalls as number) || 0,
        percentage: 0,
        byLevel: {
          high: { count: 0, percentage: 0 },
          medium: { count: 0, percentage: 0 },
          low: { count: 0, percentage: 0 },
        },
      },
      topIssues: [],
      scoreDistribution: {
        excellent: { range: "80-100", count: 0, percentage: 0 },
        good: { range: "60-79", count: 0, percentage: 0 },
        needsImprovement: { range: "40-59", count: 0, percentage: 0 },
        poor: { range: "0-39", count: 0, percentage: 0 },
      },
      trendByDate: [],
      byAgent: [],
      byCompany: [],
    },
    meta: {
      filtersApplied: {},
      dataPoints: 0,
      generatedAt: new Date().toISOString(),
    },
  } as StatisticsResponse;
}

/**
 * Generic adapter for any API response
 * Use this as a fallback if specific adapters aren't needed
 */
export function adaptRealApiResponse<T>(
  realResponse: unknown,
  transformer?: (data: unknown) => T
): T {
  if (transformer) {
    return transformer(realResponse);
  }

  // If no transformer provided, assume format matches
  return realResponse as T;
}
