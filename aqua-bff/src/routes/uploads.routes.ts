/**
 * Upload Routes
 * BFF endpoints for audio file uploads
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { uploadMiddleware } from '../middleware/upload.middleware';
import * as uploadsService from '../services/uploads.service';
import { uploadMetadataSchema, transactionIdParamSchema } from '../schemas/uploads.schema';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/v1/uploads
 * Upload audio files with metadata
 * Accepts multipart/form-data with:
 * - audioFiles: MP3 files (multiple allowed)
 * - agentId: string (required)
 * - companyId: string (required)
 * - projectId: string (required)
 */
router.post(
  '/api/v1/uploads',
  uploadMiddleware,
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Get files from multer
      const files = (req.files as Express.Multer.File[]) || [];

      // Validate metadata from request body
      const metadata = uploadMetadataSchema.parse({
        agentId: req.body.agentId,
        companyId: req.body.companyId,
        projectId: req.body.projectId,
      });

      // Process upload
      const result = await uploadsService.processUpload(files, metadata);

      res.status(201).json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Invalid request parameters' },
          details: error.errors,
        });
        return;
      }

      if (error instanceof Error && error.name === 'ValidationError') {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: error.message },
        });
        return;
      }

      // Handle multer errors
      if (error instanceof Error && error.message.includes('Invalid file type')) {
        res.status(400).json({
          error: { code: 'INVALID_FILE_TYPE', message: error.message },
        });
        return;
      }

      if (error instanceof Error && error.message.includes('File too large')) {
        res.status(400).json({
          error: { code: 'FILE_TOO_LARGE', message: 'File size exceeds limit' },
        });
        return;
      }

      logger.error({ err: error }, 'Failed to process upload');
      res.status(500).json({
        error: { code: 'UPLOAD_FAILED', message: 'Failed to process upload' },
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/uploads/:transactionId
 * Get upload status by transaction ID
 */
router.get(
  '/api/v1/uploads/:transactionId',
  async (req: Request, res: Response): Promise<void> => {
    try {
      // Validate path parameters
      const params = transactionIdParamSchema.parse(req.params);
      const { transactionId } = params;

      const status = await uploadsService.getUploadStatus(transactionId);
      res.json(status);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: 'INVALID_PARAMS', message: 'Invalid path parameters' },
          details: error.errors,
        });
        return;
      }

      // Check if it's a "not found" error
      if (error instanceof Error && error.message.includes('not found')) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: error.message },
        });
        return;
      }

      logger.error({ err: error, transactionId: req.params.transactionId }, 'Failed to get upload status');
      res.status(500).json({
        error: { code: 'STATUS_FETCH_FAILED', message: 'Failed to retrieve upload status' },
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

export default router;

