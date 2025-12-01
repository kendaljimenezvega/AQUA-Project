/**
 * Statistics Schema
 * Zod validation schemas for statistics endpoints
 */

import { z } from 'zod';

export const statisticsQuerySchema = z.object({
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  companyId: z.string().optional(),
  projectId: z.string().optional(),
  agentId: z.string().optional(),
});

export const drillthroughQuerySchema = z.object({
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  companyId: z.string().optional(),
  projectId: z.string().optional(),
  agentId: z.string().optional(),
  flagLevel: z.enum(['high', 'medium', 'low']).optional(),
  issueType: z.string().optional(),
  scoreRange: z.enum(['excellent', 'good', 'needsImprovement', 'poor']).optional(),
});

