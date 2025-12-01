/**
 * Upload Routes
 * BFF endpoints for audio file uploads
 */

import { Router, Request, Response, NextFunction } from 'express';
import { uploadMiddleware } from '../middleware/upload.middleware';
import * as uploadsService from '../services/uploads.service';
import { uploadMetadataSchema, transactionIdParamSchema } from '../schemas/uploads.schema';
import { validateRequest } from '../middleware/validation.middleware';
import { ValidationError, NotFoundError } from '../utils/errors';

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
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
      // Handle Zod validation errors
      if (error instanceof Error && error.name === 'ZodError') {
        next(error);
        return;
      }

      // Handle multer/validation errors
      if (error instanceof Error && error.name === 'ValidationError') {
        next(new ValidationError(error.message));
        return;
      }

      // Handle multer file errors
      if (error instanceof Error && error.message.includes('Invalid file type')) {
        next(new ValidationError(error.message));
        return;
      }

      if (error instanceof Error && error.message.includes('File too large')) {
        next(new ValidationError('File size exceeds limit'));
        return;
      }

      next(error);
    }
  }
);

/**
 * GET /api/v1/uploads/:transactionId
 * Get upload status by transaction ID
 */
router.get(
  '/api/v1/uploads/:transactionId',
  validateRequest({ params: transactionIdParamSchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { transactionId } = req.params;

      const status = await uploadsService.getUploadStatus(transactionId);
      res.json(status);
    } catch (error) {
      // Check if it's a "not found" error
      if (error instanceof Error && error.message.includes('not found')) {
        next(new NotFoundError(error.message));
        return;
      }

      next(error);
    }
  }
);

export default router;

