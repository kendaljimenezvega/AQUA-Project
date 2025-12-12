/**
 * Calls Service
 * Aggregates call data from multiple sources (JSON Server, .NET API)
 */

import { jsonServerClient } from "../clients/json-server.client";
import { mockApiClient } from "../clients/mock-api.client";
import type { Call, CallSummary } from "../types/api.types";
import type {
  CallDetailsResponse,
  CompanyReference,
  ProjectReference,
  AgentReference,
  CallScores,
  CallFlag,
  Transcripts,
  CallSentiment,
} from "../types/calls.types";
import { logger } from "../utils/logger";
import {
  WriteNotSupportedError,
  NotFoundError,
  ValidationError,
} from "../utils/errors";

/**
 * Map processState to status
 */
function mapProcessStateToStatus(
  processState: string
): "queued" | "processing" | "done" | "failed" {
  const state = processState.toLowerCase();
  if (state.includes("queued") || state.includes("pending")) {
    return "queued";
  }
  if (state.includes("processing") || state.includes("in_progress")) {
    return "processing";
  }
  if (state.includes("failed") || state.includes("error")) {
    return "failed";
  }
  return "done";
}

/**
 * Extract scores from scoreCard
 */
function extractScores(
  call: Call | null,
  callSummary: CallSummary | null
): CallScores {
  if (!call) {
    return {
      aiScore: 0,
      finalScore: null,
      isOverridden: false,
      sections: [],
    };
  }

  const sections: { name: string; score: number; weight: number }[] = [];
  let totalScore = 0;
  let totalWeight = 0;

  if (call.scoreCard?.groups) {
    call.scoreCard.groups.forEach((group) => {
      group.questions.forEach((question) => {
        const weight = question.maxPoint || 1;
        sections.push({
          name: `${group.groupName} - ${question.text}`,
          score: question.score,
          weight,
        });
        totalScore += question.score;
        totalWeight += weight;
      });
    });
  }

  const aiScore =
    totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;
  const finalScore = callSummary?.scoreCard || null;

  return {
    aiScore,
    finalScore: finalScore !== undefined ? finalScore : null,
    isOverridden: finalScore !== null && finalScore !== aiScore,
    sections,
  };
}

/**
 * Extract flags from call data
 */
function extractFlags(
  call: Call | null,
  callSummary: CallSummary | null
): CallFlag[] {
  const flags: CallFlag[] = [];

  // Extract from anomaly
  if (call?.anomaly) {
    const severity =
      call.anomaly.flag === "Red"
        ? "high"
        : call.anomaly.flag === "Yellow"
        ? "medium"
        : "low";
    flags.push({
      code: "ANOMALY",
      severity,
      description: call.anomaly.justification?.join("; ") || "Anomaly detected",
    });
  }

  // Extract from call summary issues
  if (callSummary?.Issues && callSummary.Issues.length > 0) {
    callSummary.Issues.forEach((issue, index) => {
      flags.push({
        code: `ISSUE_${index + 1}`,
        severity: callSummary.Flagged ? "high" : "medium",
        description: issue,
      });
    });
  }

  // Extract from scorecard failures
  if (call?.scoreCard?.groups) {
    call.scoreCard.groups.forEach((group) => {
      group.questions.forEach((question) => {
        if (question.result === "Fail") {
          flags.push({
            code: `SCORECARD_FAIL_${question.id}`,
            severity: "medium",
            description: `${question.text}: ${question.justification}`,
          });
        }
      });
    });
  }

  return flags;
}

/**
 * Extract transcripts from call data
 */
function extractTranscripts(call: Call | null): Transcripts {
  if (!call?.transcription) {
    return {
      diarized: [],
      raw: "",
    };
  }

  const diarized =
    call.transcription.diarization?.map((item) => ({
      speaker: item.speaker,
      text: item.text,
      turnIndex: item.turnIndex,
      sentiment: item.sentiment,
      // Note: timestamp not available in current schema, can be derived from turnIndex if needed
    })) || [];

  return {
    diarized,
    raw: call.transcription.transcriptionText || "",
  };
}

/**
 * Extract sentiment from call data
 */
function extractSentiment(call: Call | null): CallSentiment {
  if (!call?.sentimentAnalisys) {
    return {
      overall: 0,
      timeline: [],
    };
  }

  const sentimentData = call.sentimentAnalisys;
  const overall =
    sentimentData.sentiment?.reduce((sum, s) => sum + s.averageScore, 0) /
      (sentimentData.sentiment?.length || 1) || 0;

  // Build timeline from sentiment evidences
  const timeline: { timestamp: number; score: number }[] = [];
  sentimentData.sentiment?.forEach((sentiment) => {
    sentiment.evidences?.forEach((evidence) => {
      timeline.push({
        timestamp: evidence.turnIndex * 10, // Approximate timestamp based on turn index
        score: evidence.score,
      });
    });
  });

  // Sort by timestamp
  timeline.sort((a, b) => a.timestamp - b.timestamp);

  return {
    overall: Math.round(overall),
    timeline,
  };
}

/**
 * Get company reference by ID
 */
async function getCompanyReference(
  companyId: number | string | undefined
): Promise<CompanyReference | null> {
  if (!companyId) {
    return null;
  }

  try {
    const companies = await jsonServerClient.getCompanies();
    const company = companies.find((c) => c.id === String(companyId));
    return company ? { id: company.id, name: company.name } : null;
  } catch (error) {
    logger.warn({ err: error, companyId }, "Failed to fetch company reference");
    return null;
  }
}

/**
 * Get project reference by ID
 */
async function getProjectReference(
  projectId: number | string | undefined
): Promise<ProjectReference | null> {
  if (!projectId) {
    return null;
  }

  try {
    const projects = await jsonServerClient.getProjects();
    const project = projects.find((p) => p.id === String(projectId));
    return project ? { id: project.id, name: project.name } : null;
  } catch (error) {
    logger.warn({ err: error, projectId }, "Failed to fetch project reference");
    return null;
  }
}

/**
 * Get agent reference by name
 */
async function getAgentReference(
  agentName: string | undefined
): Promise<AgentReference | null> {
  if (!agentName) {
    return null;
  }

  try {
    const agents = await jsonServerClient.getAgents();
    // Try to find agent by matching firstname + lastname or just name
    const agent = agents.find((a) => {
      const fullName = `${a.firstname} ${a.lastname}`.trim();
      return (
        fullName === agentName ||
        a.firstname === agentName ||
        a.lastname === agentName
      );
    });

    if (agent) {
      return {
        id: agent.id,
        name: `${agent.firstname} ${agent.lastname}`.trim(),
        email: agent.email,
      };
    }
    return null;
  } catch (error) {
    logger.warn({ err: error, agentName }, "Failed to fetch agent reference");
    return null;
  }
}

/**
 * Calculate duration from call data
 */
function calculateDuration(call: Call | null): number {
  // Duration not directly available, can be estimated from transcription length
  // or baseCallDetails. For now, return 0 if not available
  if (!call?.baseCallDetails) {
    return 0;
  }

  const durationDetail = call.baseCallDetails.find(
    (detail) =>
      detail.name.toLowerCase().includes("duration") ||
      detail.name.toLowerCase().includes("length")
  );

  if (durationDetail?.value) {
    const match = durationDetail.value.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  return 0;
}

/**
 * Get call details by callId
 * Aggregates data from multiple sources
 */
export async function getCallDetails(
  callId: string
): Promise<CallDetailsResponse> {
  let call: Call | null = null;
  let callSummary: CallSummary | null = null;
  let audioUrl = "";

  // Fetch call data from JSON Server
  try {
    const calls = await jsonServerClient.getCalls({ callId });
    call = calls.length > 0 ? calls[0] : null;
  } catch (error) {
    logger.warn(
      { err: error, callId },
      "Failed to fetch call from JSON Server"
    );
  }

  // Fetch call summary from JSON Server
  try {
    const summaries = await jsonServerClient.getCallSummary({ callId });
    callSummary = summaries.length > 0 ? summaries[0] : null;
  } catch (error) {
    logger.warn(
      { err: error, callId },
      "Failed to fetch call summary from JSON Server"
    );
  }

  // Fetch audio from .NET API
  const transactionId = call?.transactionId || callSummary?.transactionId;
  if (transactionId) {
    try {
      const audio = await mockApiClient.getAudioByTransactionId(transactionId);
      audioUrl = audio?.audio || "";
    } catch (error) {
      logger.warn(
        { err: error, transactionId },
        "Failed to fetch audio from .NET API"
      );
    }
  }

  // If no call found, return minimal response
  if (!call && !callSummary) {
    throw new Error(`Call with ID ${callId} not found`);
  }

  // Get reference data (company, project, agent)
  const [company, project, agent] = await Promise.all([
    getCompanyReference(call?.companyId || callSummary?.companyId),
    getProjectReference(call?.projectId || callSummary?.projectId),
    getAgentReference(call?.agentName || callSummary?.agentName),
  ]);

  // Build response
  const response: CallDetailsResponse = {
    id: call?.id || callSummary?.id || callId,
    transactionId: call?.transactionId || callSummary?.transactionId || "",
    callId: call?.callId || callSummary?.callId || callId,
    status: mapProcessStateToStatus(call?.processState || "done"),
    dateTime:
      call?.processDate || callSummary?.processDate || new Date().toISOString(),
    duration: calculateDuration(call),
    company,
    project,
    agent,
    summary:
      callSummary?.Issues?.join("; ") || call?.sentimentAnalisys?.summary || "",
    scores: extractScores(call, callSummary),
    flags: extractFlags(call, callSummary),
    transcripts: extractTranscripts(call),
    sentiment: extractSentiment(call),
    qcFeedback: call?.qcFeedback
      ? {
          summary: call.qcFeedback.summary,
          lastUpdatedBy: call.qcFeedback.lastUpdatedBy,
          lastUpdatedAt: call.qcFeedback.lastUpdatedAt,
        }
      : {
          summary: null,
          lastUpdatedBy: null,
          lastUpdatedAt: null,
        },
    audioUrl,
    scoreCard: call?.scoreCard, // Include scoreCard for override functionality
  };

  return response;
}

/**
 * QC Feedback result type
 */
export interface QCFeedbackResult {
  callId: string;
  summary: string;
  savedAt: string;
  savedBy: string;
}

/**
 * Save QC feedback for a call
 * Only Quality Control role can save feedback
 */
export async function saveQCFeedback(
  callId: string,
  summary: string,
  userId?: string
): Promise<QCFeedbackResult> {
  // 1. Verify call exists
  let call: Call | null = null;
  let callSummary: CallSummary | null = null;

  try {
    const calls = await jsonServerClient.getCalls({ callId });
    call = calls.length > 0 ? calls[0] : null;
  } catch (error) {
    logger.warn({ err: error, callId }, "Failed to fetch call for QC feedback");
  }

  // Also check CallSummary if call not found
  if (!call) {
    try {
      const summaries = await jsonServerClient.getCallSummary({ callId });
      if (summaries.length === 0) {
        throw new NotFoundError(`Call not found: ${callId}`);
      }
      callSummary = summaries[0];
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.warn({ err: error, callId }, "Failed to verify call exists");
    }
  }

  // 2. Prepare QC feedback data
  const qcFeedback = {
    summary,
    lastUpdatedBy: userId || "unknown",
    lastUpdatedAt: new Date().toISOString(),
  };

  try {
    if (call) {
      // Call exists - patch it with QC feedback
      await jsonServerClient.patchCall(call.id, {
        qcFeedback,
      } as Partial<Call> & Record<string, unknown>);
    } else if (callSummary) {
      // Call doesn't exist but CallSummary does - create a new call record
      const newCall: Omit<Call, "id"> = {
        callId: callSummary.callId,
        transactionId: callSummary.transactionId || "",
        companyId: callSummary.companyId || 0,
        projectId: callSummary.projectId || 0,
        agentName: callSummary.agentName || "",
        audio: null,
        audioName: callSummary.audioName || "",
        audioSize: 0,
        fileExtension: ".mp3",
        transcription: {
          transcriptionText: "",
          diarization: [],
        },
        processState: "completed",
        processDate: callSummary.processDate || new Date().toISOString(),
        baseCallDetails: [],
        scoreCard: {
          groups: [],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: "",
        },
        anomaly: {
          flag: callSummary.Flagged ? "Red" : "Green",
          justification: callSummary.Issues || [],
        },
        qcFeedback,
      };

      // Create the call record with QC feedback
      await jsonServerClient.createCall(newCall);
    } else {
      throw new NotFoundError(`Call not found: ${callId}`);
    }

    return {
      callId,
      summary,
      savedAt: new Date().toISOString(),
      savedBy: userId || "unknown",
    };
  } catch (error: unknown) {
    // If PATCH not supported or resource not found, throw specific error
    if (error instanceof Error) {
      if (
        error.message === "PATCH_NOT_SUPPORTED" ||
        error.message.includes("404")
      ) {
        throw new WriteNotSupportedError("QC feedback endpoint not available");
      }
      if (
        error instanceof WriteNotSupportedError ||
        error instanceof NotFoundError
      ) {
        throw error;
      }
    }

    logger.error({ err: error, callId }, "Failed to save QC feedback");
    throw new WriteNotSupportedError(
      "QC feedback saving is not available in this environment"
    );
  }
}

/**
 * Delete QC feedback for a call
 * Only Quality Control role can delete feedback
 */
export async function deleteQCFeedback(
  callId: string,
  userId?: string
): Promise<void> {
  // 1. Verify call exists
  let call: Call | null = null;

  try {
    const calls = await jsonServerClient.getCalls({ callId });
    call = calls.length > 0 ? calls[0] : null;
  } catch (error) {
    logger.warn({ err: error, callId }, "Failed to fetch call for QC feedback deletion");
  }

  if (!call) {
    throw new NotFoundError(`Call not found: ${callId}`);
  }

  // 2. Check if feedback exists
  if (!call.qcFeedback || !call.qcFeedback.summary) {
    logger.warn({ callId }, "No QC feedback to delete");
    return; // Nothing to delete, but don't throw error
  }

  // 3. Remove QC feedback by setting summary to empty string
  // This effectively deletes the feedback while keeping the field structure
  // Frontend will check if summary has content to determine if feedback exists
  try {
    const result = await jsonServerClient.patchCall(call.id, {
      qcFeedback: {
        summary: "",
        lastUpdatedBy: userId || "unknown",
        lastUpdatedAt: new Date().toISOString(),
      },
    } as Partial<Call> & Record<string, unknown>);

    logger.info({ callId, userId, resultId: result.id }, "QC feedback deleted successfully");
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (
        error.message === "PATCH_NOT_SUPPORTED" ||
        error.message.includes("404")
      ) {
        throw new WriteNotSupportedError("QC feedback deletion endpoint not available");
      }
      if (
        error instanceof WriteNotSupportedError ||
        error instanceof NotFoundError
      ) {
        throw error;
      }
    }

    logger.error({ err: error, callId }, "Failed to delete QC feedback");
    throw new WriteNotSupportedError(
      "QC feedback deletion is not available in this environment"
    );
  }
}

/**
 * Score Override result type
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
 * Calculate AI score from call's scoreCard
 */
export function calculateAiScore(call: Call | null): number {
  if (!call?.scoreCard?.groups) {
    return 0;
  }

  let totalScore = 0;
  let totalWeight = 0;

  call.scoreCard.groups.forEach((group) => {
    group.questions.forEach((question) => {
      const weight = question.maxPoint || 1;
      totalScore += question.score;
      totalWeight += weight;
    });
  });

  return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;
}

/**
 * Override AI score with final score
 * Only Quality Control role can override scores
 */
export async function overrideScore(
  callId: string,
  finalScore: number,
  reason?: string,
  userId?: string
): Promise<ScoreOverrideResult> {
  // 1. Verify call exists
  let call: Call | null = null;
  let callSummary: CallSummary | null = null;

  try {
    const calls = await jsonServerClient.getCalls({ callId });
    call = calls.length > 0 ? calls[0] : null;
  } catch (error) {
    logger.warn(
      { err: error, callId },
      "Failed to fetch call for score override"
    );
  }

  // Also check CallSummary
  try {
    const summaries = await jsonServerClient.getCallSummary({ callId });
    callSummary = summaries && summaries.length > 0 ? summaries[0] : null;
  } catch (error) {
    logger.warn(
      { err: error, callId },
      "Failed to fetch call summary for score override"
    );
  }

  if (!call && !callSummary) {
    throw new NotFoundError(`Call not found: ${callId}`);
  }

  // 2. Validate score range
  if (finalScore < 0 || finalScore > 100) {
    throw new ValidationError("Score must be between 0 and 100");
  }

  // 3. Calculate AI score
  const aiScore = call ? calculateAiScore(call) : callSummary?.scoreCard || 0;

  // 4. Try to save score override
  try {
    const scoreOverride = {
      originalAiScore: aiScore,
      finalScore,
      reason: reason || null,
      overriddenBy: userId || "unknown",
      overriddenAt: new Date().toISOString(),
    };

    // Try to patch the Call record if it exists
    if (call) {
      await jsonServerClient.patchCall(call.id, {
        finalScore,
        scoreOverride,
      } as Partial<Call> & Record<string, unknown>);
    } else if (callSummary) {
      // Call doesn't exist but CallSummary does - create a new call record with score override
      // This matches the pattern used in saveQCFeedback
      const newCall: Omit<Call, "id"> & Record<string, unknown> = {
        callId: callSummary.callId,
        transactionId: callSummary.transactionId || "",
        companyId: callSummary.companyId || 0,
        projectId: callSummary.projectId || 0,
        agentName: callSummary.agentName || "",
        audio: null,
        audioName: callSummary.audioName || "",
        audioSize: 0,
        fileExtension: ".mp3",
        transcription: {
          transcriptionText: "",
          diarization: [],
        },
        processState: "completed",
        processDate: callSummary.processDate || new Date().toISOString(),
        baseCallDetails: [],
        scoreCard: {
          groups: [],
        },
        sentimentAnalisys: {
          sentiment: [],
          summary: "",
        },
        anomaly: {
          flag: callSummary.Flagged ? "Red" : "Green",
          justification: callSummary.Issues || [],
        },
        finalScore,
        scoreOverride,
      };

      // Create the call record with score override
      await jsonServerClient.createCall(newCall);
    } else {
      throw new NotFoundError(`Call not found: ${callId}`);
    }

    return {
      callId,
      aiScore,
      finalScore,
      isOverridden: true,
      overriddenAt: new Date().toISOString(),
      overriddenBy: userId || "unknown",
    };
  } catch (error: unknown) {
    // If PATCH not supported or resource not found, throw specific error
    if (error instanceof Error) {
      if (
        error.message === "PATCH_NOT_SUPPORTED" ||
        error.message.includes("404") ||
        error.message.includes("405")
      ) {
        throw new WriteNotSupportedError(
          "Score override endpoint not available"
        );
      }
      if (
        error instanceof WriteNotSupportedError ||
        error instanceof NotFoundError ||
        error instanceof ValidationError
      ) {
        throw error;
      }
    }

    logger.error({ err: error, callId }, "Failed to override score");
    throw new WriteNotSupportedError(
      "Score override is not available in this environment"
    );
  }
}

/**
 * Calls list item type for list endpoint
 */
export interface CallListItem {
  id: string;
  callId: string;
  transactionId: string;
  dateTime: string;
  duration: number;
  company: CompanyReference | null;
  project: ProjectReference | null;
  agent: AgentReference | null;
  aiScore: number;
  finalScore: number | null;
  flags: CallFlag[];
  status: "queued" | "processing" | "done" | "failed";
}

/**
 * Calls list response type
 */
export interface CallsListResponse {
  data: CallListItem[];
  meta: {
    count: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

/**
 * Get calls list with filters
 * Aggregates data from Calls and CallSummary to provide enriched list view
 */
export async function getCallsList(filters: {
  companyId?: number;
  projectId?: number;
  agentId?: string;
  dateFrom?: string;
  dateTo?: string;
  flagged?: ("high" | "medium" | "low")[];
  page?: number;
  pageSize?: number;
  sortBy?: "dateTime" | "score" | "flag" | "company" | "project" | "agent";
  sortOrder?: "asc" | "desc";
}): Promise<CallsListResponse> {
  const page = filters.page || 1;
  const pageSize = filters.pageSize || 20;

  // Build API filters for JSON Server
  const apiFilters: import("../types/api.types").CallFilters = {};

  if (filters.companyId) {
    apiFilters.companyId = filters.companyId;
  }
  if (filters.projectId) {
    apiFilters.projectId = filters.projectId;
  }
  if (filters.dateFrom) {
    apiFilters.date_from = filters.dateFrom;
  }
  if (filters.dateTo) {
    apiFilters.date_to = filters.dateTo;
  }

  // Fetch calls and summaries
  const [calls, summaries] = await Promise.all([
    jsonServerClient.getCalls(apiFilters).catch(() => []),
    jsonServerClient.getCallSummary(apiFilters).catch(() => []),
  ]);

  // Create a map of callId -> summary for quick lookup
  const summaryMap = new Map<string, CallSummary>();
  summaries.forEach((summary) => {
    summaryMap.set(summary.callId, summary);
  });

  // Build enriched list items
  const items: CallListItem[] = [];
  const processedCallIds = new Set<string>();

  // Process calls
  for (const call of calls) {
    if (processedCallIds.has(call.callId)) continue;
    processedCallIds.add(call.callId);

    const summary = summaryMap.get(call.callId) || null;
    const scores = extractScores(call, summary);
    const flags = extractFlags(call, summary);

    // Filter by flagged level if specified (supports multi-select)
    if (filters.flagged && filters.flagged.length > 0) {
      const hasMatchingFlag = flags.some((f) =>
        filters.flagged!.includes(f.severity)
      );
      if (!hasMatchingFlag) continue;
    }

    // Filter by agentId if specified (need to match agent name)
    if (filters.agentId) {
      try {
        const agent = await jsonServerClient.getAgentById(filters.agentId);
        const agentFullName = `${agent.firstname} ${agent.lastname}`.trim();
        if (
          call.agentName !== agentFullName &&
          call.agentName !== agent.firstname
        ) {
          continue;
        }
      } catch {
        // If agent lookup fails, skip this call
        continue;
      }
    }

    const [company, project, agent] = await Promise.all([
      getCompanyReference(call.companyId),
      getProjectReference(call.projectId),
      getAgentReference(call.agentName),
    ]);

    items.push({
      id: call.id,
      callId: call.callId,
      transactionId: call.transactionId,
      dateTime: call.processDate,
      duration: calculateDuration(call),
      company,
      project,
      agent,
      aiScore: scores.aiScore,
      finalScore: scores.finalScore,
      flags,
      status: mapProcessStateToStatus(call.processState),
    });
  }

  // Also process summaries that don't have corresponding calls
  // Batch fetch all missing calls in parallel to avoid N+1 query problem
  const missingCallIds = summaries
    .filter((summary) => !processedCallIds.has(summary.callId))
    .map((summary) => summary.callId);

  // Fetch all missing calls in parallel
  const missingCallsMap = new Map<string, Call>();
  if (missingCallIds.length > 0) {
    try {
      // Fetch all missing calls in parallel using Promise.all
      const callPromises = missingCallIds.map((callId) =>
        jsonServerClient.getCalls({ callId }).catch((error) => {
          logger.warn(
            { err: error, callId },
            "Failed to fetch call for flag extraction"
          );
          return []; // Return empty array on error
        })
      );

      const callResultsArray = await Promise.all(callPromises);

      // Build map of callId -> Call for quick lookup
      callResultsArray.forEach((callResults) => {
        if (callResults.length > 0) {
          const call = callResults[0];
          missingCallsMap.set(call.callId, call);
        }
      });
    } catch (error) {
      logger.warn({ err: error }, "Failed to batch fetch missing calls");
    }
  }

  // Process summaries with pre-fetched calls
  for (const summary of summaries) {
    if (processedCallIds.has(summary.callId)) continue;
    processedCallIds.add(summary.callId);

    // Use pre-fetched call from map, or null if not found
    // This ensures we use Red/Yellow/Green flag values from anomaly.flag when available
    // Falls back to summary data if call is not available
    const callForFlags = missingCallsMap.get(summary.callId) || null;
    const flags = extractFlags(callForFlags, summary);

    // Filter by flagged level if specified (supports multi-select)
    if (filters.flagged && filters.flagged.length > 0) {
      const hasMatchingFlag = flags.some((f) =>
        filters.flagged!.includes(f.severity)
      );
      if (!hasMatchingFlag) continue;
    }

    // Filter by agentId if specified
    if (filters.agentId) {
      try {
        const agent = await jsonServerClient.getAgentById(filters.agentId);
        const agentFullName = `${agent.firstname} ${agent.lastname}`.trim();
        if (
          summary.agentName !== agentFullName &&
          summary.agentName !== agent.firstname &&
          summary.agentName !== agent.lastname
        ) {
          continue;
        }
      } catch {
        continue;
      }
    }

    const [company, project, agent] = await Promise.all([
      getCompanyReference(summary.companyId),
      getProjectReference(summary.projectId),
      getAgentReference(summary.agentName),
    ]);

    items.push({
      id: summary.id,
      callId: summary.callId,
      transactionId: summary.transactionId,
      dateTime: summary.processDate,
      duration: 0, // Duration not available in summary
      company,
      project,
      agent,
      aiScore: summary.scoreCard || 0,
      finalScore: summary.scoreCard || null,
      flags,
      status: "done", // Summary implies processing is done
    });
  }

  // Dynamic sorting based on sortBy and sortOrder
  const sortBy = filters.sortBy || "dateTime";
  const sortOrder = filters.sortOrder || "desc";

  items.sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case "dateTime":
        comparison =
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
        break;
      case "score": {
        // Use finalScore ?? aiScore for comparison
        const scoreA = a.finalScore ?? a.aiScore;
        const scoreB = b.finalScore ?? b.aiScore;
        comparison = scoreA - scoreB;
        break;
      }
      case "flag": {
        // Sort by flag severity: high > medium > low > none
        const getFlagSeverity = (item: CallListItem): number => {
          if (item.flags.length === 0) return 0;
          const highestFlag = item.flags.reduce((highest, flag) => {
            const severity =
              flag.severity === "high" ? 3 : flag.severity === "medium" ? 2 : 1;
            const currentHighest =
              highest.severity === "high"
                ? 3
                : highest.severity === "medium"
                ? 2
                : 1;
            return severity > currentHighest ? flag : highest;
          });
          return highestFlag.severity === "high"
            ? 3
            : highestFlag.severity === "medium"
            ? 2
            : 1;
        };
        comparison = getFlagSeverity(a) - getFlagSeverity(b);
        break;
      }
      case "company": {
        const companyA = a.company?.name || "";
        const companyB = b.company?.name || "";
        comparison = companyA.localeCompare(companyB);
        break;
      }
      case "project": {
        const projectA = a.project?.name || "";
        const projectB = b.project?.name || "";
        comparison = projectA.localeCompare(projectB);
        break;
      }
      case "agent": {
        const agentA = a.agent?.name || "";
        const agentB = b.agent?.name || "";
        comparison = agentA.localeCompare(agentB);
        break;
      }
      default:
        // Default to dateTime
        comparison =
          new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
    }

    // Apply sort order
    return sortOrder === "asc" ? comparison : -comparison;
  });

  // Apply pagination
  const totalItems = items.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = items.slice(startIndex, endIndex);

  return {
    data: paginatedItems,
    meta: {
      count: paginatedItems.length,
      page,
      pageSize,
      totalPages,
    },
  };
}
