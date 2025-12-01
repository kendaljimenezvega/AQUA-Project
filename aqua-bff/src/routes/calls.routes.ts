/**
 * Calls Routes
 * BFF endpoints for call data
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import * as callsService from "../services/calls.service";
import { jsonServerClient } from "../clients/json-server.client";
import { mockApiClient } from "../clients/mock-api.client";
import { logger } from "../utils/logger";
import { validateRequest } from "../middleware/validation.middleware";
import { requireRole } from "../middleware/role.middleware";
import { feedbackSchema, scoreOverrideSchema } from "../schemas/calls.schema";
import {
  WriteNotSupportedError,
  NotFoundError,
  ValidationError,
} from "../utils/errors";
import type { AuthenticatedRequest } from "../middleware/role.middleware";

const router = Router();

/**
 * Path parameter validation schema
 */
const callIdParamSchema = z.object({
  callId: z.string().min(1, "callId is required"),
});

/**
 * GET /api/v1/calls/:callId/audio
 * Stream/proxy audio file for a call
 * Supports HTTP Range requests for seeking
 */
router.get(
  "/api/v1/calls/:callId/audio",
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate path parameters
      const params = callIdParamSchema.parse(req.params);
      const { callId } = params;

      // 1. Get call to find transactionId
      let call;
      try {
        call = await jsonServerClient.getCallById(callId);
      } catch (error) {
        // Try to get from call summary if direct call lookup fails
        try {
          const summaries = await jsonServerClient.getCallSummary({ callId });
          if (summaries.length === 0) {
            res.status(404).json({
              error: { code: "NOT_FOUND", message: "Call not found" },
            });
            return;
          }
          // Use transactionId from summary
          const transactionId = summaries[0].transactionId;
          if (!transactionId) {
            res.status(404).json({
              error: {
                code: "AUDIO_NOT_FOUND",
                message: "Audio not available - no transaction ID",
              },
            });
            return;
          }

          // Get audio from Mock API
          const audioData = await mockApiClient.getAudios(transactionId);
          if (!audioData || audioData.length === 0) {
            res.status(404).json({
              error: {
                code: "AUDIO_NOT_FOUND",
                message: "Audio not available",
              },
            });
            return;
          }

          // Process audio (same logic as below)
          const audio = audioData[0];
          const audioBuffer = Buffer.from(audio.audio, "base64");
          handleAudioResponse(req, res, audioBuffer, audio.fileName);
          return;
        } catch (summaryError) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Call not found" },
          });
          return;
        }
      }

      if (!call) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Call not found" },
        });
        return;
      }

      // 2. Get audio from Mock API
      const transactionId = call.transactionId;
      if (!transactionId) {
        res.status(404).json({
          error: {
            code: "AUDIO_NOT_FOUND",
            message: "Audio not available - no transaction ID",
          },
        });
        return;
      }

      const audioData = await mockApiClient.getAudios(transactionId);
      if (!audioData || audioData.length === 0) {
        res.status(404).json({
          error: { code: "AUDIO_NOT_FOUND", message: "Audio not available" },
        });
        return;
      }

      // 3. Audio is base64 encoded in the response
      const audio = audioData[0];
      const audioBuffer = Buffer.from(audio.audio, "base64");

      // 4. Handle Range requests or send full audio
      handleAudioResponse(req, res, audioBuffer, audio.fileName);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "INVALID_PARAMS", message: "Invalid path parameters" },
          details: error.errors,
        });
        return;
      }

      logger.error(
        { err: error, callId: req.params.callId },
        "Failed to fetch audio"
      );
      res.status(502).json({
        error: {
          code: "AUDIO_FETCH_FAILED",
          message: "Unable to retrieve audio file",
        },
      });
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
      res.status(416).json({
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
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate path parameters
      const params = callIdParamSchema.parse(req.params);
      const { callId } = params;

      const result = await callsService.getCallDetails(callId);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: "Invalid path parameters",
          details: error.errors,
        });
        return;
      }

      // Check if it's a "not found" error
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: "Call not found",
          message: error.message,
        });
        return;
      }

      logger.error(
        { err: error, callId: req.params.callId },
        "Failed to get call details"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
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
  async (req: Request, res: Response): Promise<void> => {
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
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }

      if (error instanceof WriteNotSupportedError) {
        res.status(501).json({
          success: false,
          error: {
            code: "WRITE_NOT_SUPPORTED",
            message: "QC feedback saving is not available in this environment",
          },
        });
        return;
      }

      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }

      logger.error(
        { err: error, callId: req.params.callId },
        "Failed to save QC feedback"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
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
  async (req: Request, res: Response): Promise<void> => {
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
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }

      if (error instanceof ValidationError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: error.message },
        });
        return;
      }

      if (error instanceof NotFoundError) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }

      if (error instanceof WriteNotSupportedError) {
        res.status(501).json({
          success: false,
          error: {
            code: "WRITE_NOT_SUPPORTED",
            message: "Score override is not available in this environment",
          },
        });
        return;
      }

      logger.error(
        { err: error, callId: req.params.callId },
        "Failed to override score"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

export default router;
