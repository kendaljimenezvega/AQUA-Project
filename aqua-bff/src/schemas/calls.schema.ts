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

