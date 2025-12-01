/**
 * Calls Routes
 * BFF endpoints for call data
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as callsService from '../services/calls.service';
import { logger } from '../utils/logger';

const router = Router();

/**
 * Path parameter validation schema
 */
const callIdParamSchema = z.object({
  callId: z.string().min(1, 'callId is required'),
});

/**
 * GET /api/v1/calls/:callId
 * Get call details by callId
 * Aggregates data from JSON Server (Calls, CallSummary) and .NET API (Audios)
 */
router.get('/api/v1/calls/:callId', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate path parameters
    const params = callIdParamSchema.parse(req.params);
    const { callId } = params;

    const result = await callsService.getCallDetails(callId);
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid path parameters',
        details: error.errors,
      });
      return;
    }

    // Check if it's a "not found" error
    if (error instanceof Error && error.message.includes('not found')) {
      res.status(404).json({
        error: 'Call not found',
        message: error.message,
      });
      return;
    }

    logger.error({ err: error, callId: req.params.callId }, 'Failed to get call details');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

