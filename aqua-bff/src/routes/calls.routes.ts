/**
 * Calls Routes
 * BFF endpoints for call data
 */

import { Router, Request, Response, NextFunction } from "express";
import * as callsService from "../services/calls.service";
import { jsonServerClient } from "../clients/json-server.client";
import { mockApiClient } from "../clients/mock-api.client";
import { logger } from "../utils/logger";
import {
  validateRequest,
  callIdParamSchema,
} from "../middleware/validation.middleware";
import { requireRole, extractRoleContext } from "../middleware/role.middleware";
import {
  feedbackSchema,
  scoreOverrideSchema,
  callsListQuerySchema,
} from "../schemas/calls.schema";
import {
  NotFoundError,
  UnauthorizedError,
  UpstreamError,
} from "../utils/errors";
import type { AuthenticatedRequest } from "../middleware/role.middleware";

const router = Router();

/**
 * Middleware to enforce CSA self-scope (FR3 requirement)
 * If user is CSA, automatically filter by their agentId
 */
const enforceCSASelfScope = async (
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const roleName = req.roleName;
  const isCSA = roleName === "Customer Support Agent" || roleName === "CSA";

  if (!isCSA) {
    next();
    return;
  }

  const userId = req.userId;
  if (!userId) {
    next(
      new UnauthorizedError(
        "User context is required to enforce CSA self-scope"
      )
    );
    return;
  }

  try {
    // Try to get agent by userId
    const agent = await jsonServerClient.getAgentById(String(userId));
    req.query.agentId = agent.id;
    logger.info(
      { userId, roleName, agentId: agent.id },
      "Enforcing CSA self-scope via direct agent lookup"
    );
    next();
  } catch (error) {
    // If agent not found by userId, set agentId to a non-existent ID
    // This will result in an empty calls list, showing the "no calls to review" message
    logger.warn(
      { err: error, userId, roleName },
      "Agent not found by userId, returning empty result for CSA self-scope"
    );
    // Set agentId to a non-existent ID to ensure empty results
    req.query.agentId = "__no_agent_found__";
    next();
  }
};

/**
 * GET /api/v1/calls
 * Get calls list with optional filters
 * Supports filtering by company, project, agent, date range, and flagged status
 * FR3: Enforces CSA self-scope (only see own calls)
 */
router.get(
  "/api/v1/calls",
  extractRoleContext,
  enforceCSASelfScope,
  validateRequest({ query: callsListQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Normalize flagged parameter: Express may send string or array
      // Convert single string to array for consistency
      let flagged: ("high" | "medium" | "low")[] | undefined;
      if (req.query.flagged) {
        if (Array.isArray(req.query.flagged)) {
          flagged = req.query.flagged as ("high" | "medium" | "low")[];
        } else {
          // Single value - convert to array
          flagged = [req.query.flagged as "high" | "medium" | "low"];
        }
      }

      const filters = {
        companyId: req.query.companyId
          ? Number(req.query.companyId)
          : undefined,
        projectId: req.query.projectId
          ? Number(req.query.projectId)
          : undefined,
        agentId: req.query.agentId as string | undefined,
        dateFrom: req.query.dateFrom as string | undefined,
        dateTo: req.query.dateTo as string | undefined,
        flagged,
        page: req.query.page ? Number(req.query.page) : 1,
        pageSize: req.query.pageSize ? Number(req.query.pageSize) : 20,
        sortBy: req.query.sortBy as
          | "dateTime"
          | "score"
          | "flag"
          | "company"
          | "project"
          | "agent"
          | undefined,
        sortOrder: req.query.sortOrder as "asc" | "desc" | undefined,
      };

      const result = await callsService.getCallsList(filters);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/v1/calls/:callId/audio
 * Stream/proxy audio file for a call
 * Supports HTTP Range requests for seeking
 */
router.get(
  "/api/v1/calls/:callId/audio",
  validateRequest({ params: callIdParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { callId } = req.params;

      // 1. Get call to find transactionId
      let call;
      try {
        call = await jsonServerClient.getCallById(callId);
      } catch (error) {
        // Try to get from call summary if direct call lookup fails
        try {
          const summaries = await jsonServerClient.getCallSummary({ callId });
          if (summaries.length === 0) {
            throw new NotFoundError("Call not found");
          }
          // Use transactionId from summary
          const transactionId = summaries[0].transactionId;
          if (!transactionId) {
            throw new NotFoundError("Audio not available - no transaction ID");
          }

          // Get audio from Mock API
          const audioData = await mockApiClient.getAudios(transactionId);
          if (!audioData || audioData.length === 0) {
            throw new NotFoundError("Audio not available");
          }

          // Process audio (same logic as below)
          const audio = audioData[0];
          const audioBuffer = Buffer.from(audio.audio, "base64");
          handleAudioResponse(req, res, audioBuffer, audio.fileName);
          return;
        } catch (summaryError) {
          if (summaryError instanceof NotFoundError) {
            throw summaryError;
          }
          throw new NotFoundError("Call not found");
        }
      }

      if (!call) {
        throw new NotFoundError("Call not found");
      }

      // 2. Get audio from Mock API
      const transactionId = call.transactionId;
      if (!transactionId) {
        throw new NotFoundError("Audio not available - no transaction ID");
      }

      const audioData = await mockApiClient.getAudios(transactionId);
      if (!audioData || audioData.length === 0) {
        throw new NotFoundError("Audio not available");
      }

      // 3. Audio is base64 encoded in the response
      const audio = audioData[0];
      const audioBuffer = Buffer.from(audio.audio, "base64");

      // 4. Handle Range requests or send full audio
      handleAudioResponse(req, res, audioBuffer, audio.fileName);
    } catch (error) {
      if (error instanceof NotFoundError) {
        next(error);
        return;
      }

      logger.error(
        { err: error, callId: req.params.callId },
        "Failed to fetch audio"
      );
      next(new UpstreamError("Unable to retrieve audio file"));
    }
  }
);

/**
 * Handle audio response with Range request support
 */
function handleAudioResponse(
  req: Request,
  res: Response,
  audioBuffer: Buffer,
  fileName?: string
): void {
  const range = req.headers.range;

  if (range) {
    // Parse Range header
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : audioBuffer.length - 1;
    const chunkSize = end - start + 1;

    // Validate range
    if (
      start >= audioBuffer.length ||
      end >= audioBuffer.length ||
      start > end
    ) {
      res.status(416);
      res.json({
        error: {
          code: "RANGE_NOT_SATISFIABLE",
          message: "Range not satisfiable",
        },
      });
      return;
    }

    // Send partial content
    res.status(206);
    res.setHeader(
      "Content-Range",
      `bytes ${start}-${end}/${audioBuffer.length}`
    );
    res.setHeader("Content-Length", chunkSize);
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Accept-Ranges", "bytes");
    if (fileName) {
      res.setHeader("Content-Disposition", `inline; filename="${fileName}"`);
    }

    res.send(audioBuffer.slice(start, end + 1));
  } else {
    // Send full audio
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audioBuffer.length);
    res.setHeader("Accept-Ranges", "bytes");
    if (fileName) {
      res.setHeader("Content-Disposition", `inline; filename="${fileName}"`);
    }

    res.send(audioBuffer);
  }
}

/**
 * GET /api/v1/calls/:callId
 * Get call details by callId
 * Aggregates data from JSON Server (Calls, CallSummary) and .NET API (Audios)
 */
router.get(
  "/api/v1/calls/:callId",
  validateRequest({ params: callIdParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { callId } = req.params;

      const result = await callsService.getCallDetails(callId);
      res.json({ data: result });
    } catch (error) {
      // Check if it's a "not found" error
      if (error instanceof Error && error.message.includes("not found")) {
        next(new NotFoundError(error.message));
        return;
      }

      next(error);
    }
  }
);

/**
 * POST /api/v1/calls/:callId/feedback
 * Save QC feedback for a call
 * Only Quality Control role can save feedback
 */
router.post(
  "/api/v1/calls/:callId/feedback",
  requireRole("Quality Control"),
  validateRequest({
    params: callIdParamSchema,
    body: feedbackSchema,
  }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validation is handled by middleware, so params and body are already validated
      const { callId } = req.params;
      const { summary } = req.body;
      const userId = (req as AuthenticatedRequest).userId;

      const result = await callsService.saveQCFeedback(callId, summary, userId);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      // Custom errors are already properly typed, just pass them through
      next(error);
    }
  }
);

/**
 * DELETE /api/v1/calls/:callId/feedback
 * Delete QC feedback for a call
 * Only Quality Control role can delete feedback
 */
router.delete(
  "/api/v1/calls/:callId/feedback",
  requireRole("Quality Control"),
  validateRequest({
    params: callIdParamSchema,
  }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { callId } = req.params;
      const userId = (req as AuthenticatedRequest).userId;

      await callsService.deleteQCFeedback(callId, userId);
      res.json({
        success: true,
        message: "QC feedback deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/v1/calls/:callId/score
 * Override AI score with final score
 * Only Quality Control role can override scores
 */
router.put(
  "/api/v1/calls/:callId/score",
  requireRole("Quality Control"),
  validateRequest({
    params: callIdParamSchema,
    body: scoreOverrideSchema,
  }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { callId } = req.params;
      const { finalScore, reason } = req.body;
      const userId = (req as AuthenticatedRequest).userId;

      const result = await callsService.overrideScore(
        callId,
        finalScore,
        reason,
        userId
      );
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      // Custom errors are already properly typed, just pass them through
      next(error);
    }
  }
);

export default router;
