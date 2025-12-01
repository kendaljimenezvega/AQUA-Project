/**
 * Calls Service
 * Aggregates call data from multiple sources (JSON Server, .NET API)
 */

import { jsonServerClient } from '../clients/json-server.client';
import { mockApiClient } from '../clients/mock-api.client';
import type { Call, CallSummary } from '../types/api.types';
import type {
  CallDetailsResponse,
  CompanyReference,
  ProjectReference,
  AgentReference,
  CallScores,
  CallFlag,
  Transcripts,
  CallSentiment,
} from '../types/calls.types';
import { logger } from '../utils/logger';

/**
 * Map processState to status
 */
function mapProcessStateToStatus(processState: string): 'queued' | 'processing' | 'done' | 'failed' {
  const state = processState.toLowerCase();
  if (state.includes('queued') || state.includes('pending')) {
    return 'queued';
  }
  if (state.includes('processing') || state.includes('in_progress')) {
    return 'processing';
  }
  if (state.includes('failed') || state.includes('error')) {
    return 'failed';
  }
  return 'done';
}

/**
 * Extract scores from scoreCard
 */
function extractScores(call: Call | null, callSummary: CallSummary | null): CallScores {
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

  const aiScore = totalWeight > 0 ? Math.round((totalScore / totalWeight) * 100) : 0;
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
function extractFlags(call: Call | null, callSummary: CallSummary | null): CallFlag[] {
  const flags: CallFlag[] = [];

  // Extract from anomaly
  if (call?.anomaly) {
    const severity = call.anomaly.flag === 'Red' ? 'high' : call.anomaly.flag === 'Yellow' ? 'medium' : 'low';
    flags.push({
      code: 'ANOMALY',
      severity,
      description: call.anomaly.justification?.join('; ') || 'Anomaly detected',
    });
  }

  // Extract from call summary issues
  if (callSummary?.Issues && callSummary.Issues.length > 0) {
    callSummary.Issues.forEach((issue, index) => {
      flags.push({
        code: `ISSUE_${index + 1}`,
        severity: callSummary.Flagged ? 'high' : 'medium',
        description: issue,
      });
    });
  }

  // Extract from scorecard failures
  if (call?.scoreCard?.groups) {
    call.scoreCard.groups.forEach((group) => {
      group.questions.forEach((question) => {
        if (question.result === 'Fail') {
          flags.push({
            code: `SCORECARD_FAIL_${question.id}`,
            severity: 'medium',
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
      raw: '',
    };
  }

  const diarized = call.transcription.diarization?.map((item) => ({
    speaker: item.speaker,
    text: item.text,
    // Note: timestamp not available in current schema, can be derived from turnIndex if needed
  })) || [];

  return {
    diarized,
    raw: call.transcription.transcriptionText || '',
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
  const overall = sentimentData.sentiment?.reduce((sum, s) => sum + s.averageScore, 0) / (sentimentData.sentiment?.length || 1) || 0;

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
async function getCompanyReference(companyId: number | string | undefined): Promise<CompanyReference | null> {
  if (!companyId) {
    return null;
  }

  try {
    const companies = await jsonServerClient.getCompanies();
    const company = companies.find((c) => c.id === String(companyId));
    return company ? { id: company.id, name: company.name } : null;
  } catch (error) {
    logger.warn({ err: error, companyId }, 'Failed to fetch company reference');
    return null;
  }
}

/**
 * Get project reference by ID
 */
async function getProjectReference(projectId: number | string | undefined): Promise<ProjectReference | null> {
  if (!projectId) {
    return null;
  }

  try {
    const projects = await jsonServerClient.getProjects();
    const project = projects.find((p) => p.id === String(projectId));
    return project ? { id: project.id, name: project.name } : null;
  } catch (error) {
    logger.warn({ err: error, projectId }, 'Failed to fetch project reference');
    return null;
  }
}

/**
 * Get agent reference by name
 */
async function getAgentReference(agentName: string | undefined): Promise<AgentReference | null> {
  if (!agentName) {
    return null;
  }

  try {
    const agents = await jsonServerClient.getAgents();
    // Try to find agent by matching firstname + lastname or just name
    const agent = agents.find((a) => {
      const fullName = `${a.firstname} ${a.lastname}`.trim();
      return fullName === agentName || a.firstname === agentName || a.lastname === agentName;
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
    logger.warn({ err: error, agentName }, 'Failed to fetch agent reference');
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

  const durationDetail = call.baseCallDetails.find((detail) =>
    detail.name.toLowerCase().includes('duration') || detail.name.toLowerCase().includes('length')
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
export async function getCallDetails(callId: string): Promise<CallDetailsResponse> {
  let call: Call | null = null;
  let callSummary: CallSummary | null = null;
  let audioUrl = '';

  // Fetch call data from JSON Server
  try {
    const calls = await jsonServerClient.getCalls({ callId });
    call = calls.length > 0 ? calls[0] : null;
  } catch (error) {
    logger.warn({ err: error, callId }, 'Failed to fetch call from JSON Server');
  }

  // Fetch call summary from JSON Server
  try {
    const summaries = await jsonServerClient.getCallSummary({ callId });
    callSummary = summaries.length > 0 ? summaries[0] : null;
  } catch (error) {
    logger.warn({ err: error, callId }, 'Failed to fetch call summary from JSON Server');
  }

  // Fetch audio from .NET API
  const transactionId = call?.transactionId || callSummary?.transactionId;
  if (transactionId) {
    try {
      const audio = await mockApiClient.getAudioByTransactionId(transactionId);
      audioUrl = audio?.audio || '';
    } catch (error) {
      logger.warn({ err: error, transactionId }, 'Failed to fetch audio from .NET API');
    }
  }

  // If no call found, return minimal response
  if (!call && !callSummary) {
    throw new Error(`Call with callId ${callId} not found`);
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
    transactionId: call?.transactionId || callSummary?.transactionId || '',
    callId: call?.callId || callSummary?.callId || callId,
    status: mapProcessStateToStatus(call?.processState || 'done'),
    dateTime: call?.processDate || callSummary?.processDate || new Date().toISOString(),
    duration: calculateDuration(call),
    company,
    project,
    agent,
    summary: callSummary?.Issues?.join('; ') || call?.sentimentAnalisys?.summary || '',
    scores: extractScores(call, callSummary),
    flags: extractFlags(call, callSummary),
    transcripts: extractTranscripts(call),
    sentiment: extractSentiment(call),
    qcFeedback: {
      summary: null, // QC feedback not available in current schema
      lastUpdatedBy: null,
      lastUpdatedAt: null,
    },
    audioUrl,
  };

  return response;
}

