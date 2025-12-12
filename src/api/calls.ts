import { apiClient, handleApiError } from "./client";
import { endpoints } from "./endpoints";
import { API_ENDPOINTS } from "@/constants/api";
import { buildQueryString } from "@/lib/api-helpers";
import type {
  Call,
  CallFilters,
  CallListItem,
  CallsListResponse,
} from "@/types";

/**
 * Get calls with optional filters from BFF
 * Returns CallListItem[] array (raw BFF response data)
 */
export async function getCalls(filters?: CallFilters): Promise<CallListItem[]> {
  // Build query params matching BFF expectations (OpenAPI convention)
  const params: Record<string, string | number | string[]> = {};

  if (filters?.companyId) params.companyId = filters.companyId;
  if (filters?.projectId) params.projectId = filters.projectId;
  if (filters?.agentId) params.agentId = filters.agentId;
  if (filters?.date_from) params.dateFrom = filters.date_from;
  if (filters?.date_to) params.dateTo = filters.date_to;
  // Send flagged as array for multi-select support (PR #20)
  if (filters?.flagged && filters.flagged.length > 0) {
    params.flagged = filters.flagged;
  }
  if (filters?.page) params.page = filters.page;
  if (filters?.page_size) params.pageSize = filters.page_size;
  if (filters?.sortBy) params.sortBy = filters.sortBy;
  if (filters?.sortOrder) params.sortOrder = filters.sortOrder;

  const queryString = buildQueryString(params);

  // Call BFF endpoint - response is wrapped in { data, meta }
  const response = await apiClient.get<CallsListResponse>(
    `${endpoints.calls()}${queryString}`
  );

  // Extract data from BFF response wrapper
  return response.data.data;
}

/**
 * BFF CallDetailsResponse type (matches BFF response structure)
 */
export interface CallDetailsResponse {
  id: string;
  transactionId: string;
  callId: string;
  status: "queued" | "processing" | "done" | "failed";
  dateTime: string;
  duration: number;
  company: { id: string; name: string } | null;
  project: { id: string; name: string } | null;
  agent: { id: string; name: string; email?: string } | null;
  summary: string;
  scores: {
    aiScore: number;
    finalScore: number | null;
    confidence: number;
  };
  flags: Array<{
    code: string;
    severity: "high" | "medium" | "low";
    description: string;
  }>;
  transcripts: {
    diarized: Array<{
      speaker: "Customer" | "Agent";
      text: string;
      timestamp?: number;
      turnIndex?: number;
      sentiment?: "Positive" | "Negative" | "Neutral";
    }>;
    raw: string;
  };
  sentiment: {
    summary: string;
    sentiment: Array<{
      speaker: "Customer" | "Agent";
      averageScore: number;
      trend: "improving" | "stable" | "declining";
      evidences: Array<{
        turnIndex: number;
        quote: string;
        score: number;
        justification: string;
      }>;
    }>;
  };
  qcFeedback: {
    summary: string | null;
    lastUpdatedBy: string | null;
    lastUpdatedAt: string | null;
  };
  audioUrl: string;
  scoreCard?: {
    groups: Array<{
      groupId: number;
      groupName: string;
      questions: Array<{
        id: number;
        text: string;
        score: number;
        maxPoint: number;
        evidences: Array<{
          speaker: "Customer" | "Agent";
          turnIndex: number;
          quote: string;
        }>;
        justification: string;
        tag: string;
        result: "Pass" | "Fail";
      }>;
    }>;
  };
}

/**
 * Map BFF CallDetailsResponse to frontend Call type
 */
function mapCallDetailsToCall(details: CallDetailsResponse): Call {
  // Convert duration from seconds to "MM:SS" format
  const minutes = Math.floor(details.duration / 60);
  const seconds = details.duration % 60;
  const durationFormatted = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  // Map flags to anomaly
  const hasHighSeverity = details.flags.some((f) => f.severity === "high");
  const hasMediumSeverity = details.flags.some((f) => f.severity === "medium");
  const anomalyFlag = hasHighSeverity
    ? "Red"
    : hasMediumSeverity
    ? "Yellow"
    : "Green";
  const anomalyJustification = details.flags.map((f) => f.description);

  // Build baseCallDetails from company/project
  const baseCallDetails = [
    { name: "Company", value: details.company?.name || null },
    { name: "Project", value: details.project?.name || null },
    { name: "Duration", value: durationFormatted },
  ];

  // Map scoreCard from BFF response, or create empty structure if not available
  const scoreCard = details.scoreCard || {
    groups: [] as Array<{
      groupId: number;
      groupName: string;
      questions: Array<{
        id: number;
        text: string;
        score: number;
        maxPoint: number;
        evidences: Array<{
          speaker: "Customer" | "Agent";
          turnIndex: number;
          quote: string;
        }>;
        justification: string;
        tag: string;
        result: "Pass" | "Fail";
      }>;
    }>,
  };

  return {
    id: details.id,
    transactionId: details.transactionId,
    callId: details.callId,
    companyId: details.company?.id ? parseInt(details.company.id) : 0,
    projectId: details.project?.id ? parseInt(details.project.id) : 0,
    agentName: details.agent?.name || "",
    audio: details.audioUrl || null,
    audioName: `${details.callId}.mp3`, // Default audio name
    audioSize: 0, // Not available from BFF
    fileExtension: "mp3", // Default
    transcription: {
      transcriptionText: details.transcripts.raw || "",
      diarization: details.transcripts.diarized.map(
        (
          item: {
            speaker: "Customer" | "Agent";
            text: string;
            turnIndex?: number;
            sentiment?: "Positive" | "Negative" | "Neutral";
          },
          index: number
        ) => ({
          turnIndex: item.turnIndex ?? index,
          speaker: item.speaker,
          text: item.text,
          sentiment: item.sentiment || "Neutral",
        })
      ),
    },
    processState: details.status,
    processDate: details.dateTime,
    baseCallDetails,
    scoreCard,
    sentimentAnalisys: {
      summary: details.sentiment.summary || "",
      sentiment: details.sentiment.sentiment || [],
    },
    anomaly: {
      flag: anomalyFlag,
      justification: anomalyJustification,
    },
    flags: details.flags, // Preserve flags with codes
    scores: details.scores, // Preserve scores with finalScore
    qcFeedback: details.qcFeedback, // Preserve QC feedback
  };
}

/**
 * Get a single call by ID
 * BFF returns { data: CallDetailsResponse }
 */
export async function getCallById(id: string): Promise<Call> {
  const response = await apiClient.get<{ data: CallDetailsResponse }>(
    `${endpoints.calls()}/${id}`
  );
  const callDetails = response.data.data;
  const mappedCall = mapCallDetailsToCall(callDetails);

  // Preserve request ID from response if available
  const requestId = (callDetails as { _requestId?: string })._requestId;
  if (requestId) {
    (mappedCall as Call & { _requestId?: string })._requestId = requestId;
  }

  return mappedCall;
}

/**
 * Get call by transaction ID
 * Note: This function may not work correctly with BFF as transactionId filtering
 * may not be supported. Consider using getCallById with callId instead.
 */
export async function getCallByTransactionId(
  transactionId: string
): Promise<Call | null> {
  // BFF doesn't support transactionId filter directly
  // This would need to be implemented in BFF or use a different approach
  const calls = await getCalls();
  const found = calls.find((call) => call.transactionId === transactionId);
  if (!found) return null;

  // CallListItem doesn't match Call type, need to fetch full call details
  // For now, return null as this endpoint needs BFF support
  return null;
}

/**
 * QC Feedback Result type (matches BFF response)
 */
export interface QCFeedbackResult {
  callId: string;
  summary: string;
  savedAt: string;
  savedBy: string;
}

/**
 * Score Override Result type (matches BFF response)
 */
export interface ScoreOverrideResult {
  callId: string;
  aiScore: number;
  finalScore: number;
  isOverridden: boolean;
  overriddenAt: string;
  overriddenBy: string;
}

/**
 * BFF response wrapper for QC feedback
 */
interface QCFeedbackResponse {
  success: boolean;
  data: QCFeedbackResult;
}

/**
 * BFF response wrapper for score override
 */
interface ScoreOverrideResponse {
  success: boolean;
  data: ScoreOverrideResult;
}

/**
 * Save QC feedback (manual summary) for a call
 * Only Quality Control role can save feedback
 *
 * @param callId - The call ID to save feedback for
 * @param summary - Plain text summary with coaching pointers (max 2000 characters)
 * @returns Promise resolving to QCFeedbackResult with saved feedback details
 * @throws ApiError if the call is not found, user lacks permissions, or save fails
 */
export async function saveQCFeedback(
  callId: string,
  summary: string
): Promise<QCFeedbackResult> {
  // Validate summary length client-side (matches BFF validation)
  if (!summary || summary.trim().length === 0) {
    throw new Error("Summary is required");
  }
  if (summary.length > 2000) {
    throw new Error("Summary must be 2000 characters or less");
  }

  try {
    // Call BFF endpoint - response is wrapped in { success, data }
    const response = await apiClient.post<QCFeedbackResponse>(
      `${endpoints.calls()}/${callId}/feedback`,
      { summary: summary.trim() }
    );

    // Extract data from BFF response wrapper
    return response.data.data;
  } catch (error) {
    // Use handleApiError to convert to ApiError format
    throw handleApiError(error);
  }
}

/**
 * Delete QC feedback for a call
 * Only Quality Control role can delete feedback
 *
 * @param callId - The call ID to delete feedback for
 * @returns Promise resolving to void
 * @throws ApiError if the call is not found, user lacks permissions, or delete fails
 */
export async function deleteQCFeedback(callId: string): Promise<void> {
  try {
    await apiClient.delete(`${endpoints.calls()}/${callId}/feedback`);
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Override AI score with final score
 * Only Quality Control role can override scores
 *
 * @param callId - The call ID to override score for
 * @param finalScore - Final score to set (0-100)
 * @param reason - Optional reason for override (max 500 characters)
 * @returns Promise resolving to ScoreOverrideResult with override details
 * @throws ApiError if the call is not found, user lacks permissions, or save fails
 */
export async function overrideScore(
  callId: string,
  finalScore: number,
  reason?: string
): Promise<ScoreOverrideResult> {
  // Validate score range client-side (matches BFF validation)
  if (finalScore < 0 || finalScore > 100) {
    throw new Error("Score must be between 0 and 100");
  }

  // Validate reason length if provided
  if (reason && reason.length > 500) {
    throw new Error("Reason must be 500 characters or less");
  }

  try {
    // Call BFF endpoint - response is wrapped in { success, data }
    // Use path directly since apiClient already has baseURL configured
    const response = await apiClient.put<ScoreOverrideResponse>(
      `${API_ENDPOINTS.CALLS}/${callId}/score`,
      {
        finalScore,
        reason: reason?.trim() || undefined,
      }
    );

    // Extract data from BFF response wrapper
    return response.data.data;
  } catch (error) {
    // Use handleApiError to convert to ApiError format
    throw handleApiError(error);
  }
}
