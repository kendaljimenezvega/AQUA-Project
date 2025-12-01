/**
 * Statistics Routes
 * BFF endpoints for statistics/reports with server-side aggregation
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { statisticsService } from '../services/statistics.service';
import { validateRequest } from '../middleware/validation.middleware';
import { statisticsQuerySchema, drillthroughQuerySchema } from '../schemas/statistics.schema';
import { logger } from '../utils/logger';
import type { StatisticsFilters, DrillthroughFilters } from '../types/statistics.types';

const router = Router();

/**
 * GET /api/v1/statistics
 * Get aggregated statistics with optional filters
 */
router.get(
  '/api/v1/statistics',
  validateRequest({ query: statisticsQuerySchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: StatisticsFilters = {
        dateFrom: req.query.dateFrom as string | undefined,
        dateTo: req.query.dateTo as string | undefined,
        companyId: req.query.companyId as string | undefined,
        projectId: req.query.projectId as string | undefined,
        agentId: req.query.agentId as string | undefined,
      };

      const statistics = await statisticsService.getStatistics(filters);
      res.json(statistics);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Invalid query parameters' },
          details: error.errors,
        });
        return;
      }

      logger.error({ err: error }, 'Failed to get statistics');
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

/**
 * GET /api/v1/statistics/drillthrough
 * Get calls list based on statistics filter context + drill-down selection
 * Converts statistics filters + drill-down parameters into a calls list query
 */
router.get(
  '/api/v1/statistics/drillthrough',
  validateRequest({ query: drillthroughQuerySchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const filters: DrillthroughFilters = {
        dateFrom: req.query.dateFrom as string | undefined,
        dateTo: req.query.dateTo as string | undefined,
        companyId: req.query.companyId as string | undefined,
        projectId: req.query.projectId as string | undefined,
        agentId: req.query.agentId as string | undefined,
        flagLevel: req.query.flagLevel as 'high' | 'medium' | 'low' | undefined,
        issueType: req.query.issueType as string | undefined,
        scoreRange: req.query.scoreRange as 'excellent' | 'good' | 'needsImprovement' | 'poor' | undefined,
      };

      const result = await statisticsService.getDrillthrough(filters);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: 'VALIDATION_ERROR', message: 'Invalid query parameters' },
          details: error.errors,
        });
        return;
      }

      logger.error({ err: error }, 'Failed to get drillthrough');
      res.status(500).json({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

export default router;

