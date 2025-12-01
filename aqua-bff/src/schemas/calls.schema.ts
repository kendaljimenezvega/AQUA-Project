/**
 * Calls Schema
 * Zod validation schemas for calls endpoints
 */

import { z } from 'zod';

export const feedbackSchema = z.object({
  summary: z.string()
    .min(1, 'Summary is required')
    .max(2000, 'Summary must be 2000 characters or less'),
});

export const scoreOverrideSchema = z.object({
  finalScore: z.number()
    .min(0, 'Score must be at least 0')
    .max(100, 'Score must be at most 100'),
  reason: z.string().max(500).optional(),
});

