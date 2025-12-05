/**
 * Calls Schema
 * Zod validation schemas for calls endpoints
 */

import { z } from "zod";

export const feedbackSchema = z.object({
  summary: z
    .string()
    .min(1, "Summary is required")
    .max(2000, "Summary must be 2000 characters or less"),
});

export const scoreOverrideSchema = z.object({
  finalScore: z
    .number()
    .min(0, "Score must be at least 0")
    .max(100, "Score must be at most 100"),
  reason: z.string().max(500).optional(),
});

/**
 * Calls list query parameters schema
 * Supports filtering by company, project, agent, date range, and flagged status
 * Supports sorting by dateTime, score, flag, company, project, agent
 */
export const callsListQuerySchema = z.object({
  companyId: z.coerce.number().optional(),
  projectId: z.coerce.number().optional(),
  agentId: z.string().optional(),
  // Accept both date strings (YYYY-MM-DD) and datetime strings (ISO format)
  dateFrom: z
    .string()
    .refine(
      (val) => {
        if (!val) return true;
        // Try to parse as date - accept YYYY-MM-DD or ISO datetime
        const date = new Date(val);
        return !isNaN(date.getTime());
      },
      {
        message:
          "dateFrom must be a valid date string (YYYY-MM-DD or ISO format)",
      }
    )
    .optional(),
  dateTo: z
    .string()
    .refine(
      (val) => {
        if (!val) return true;
        // Try to parse as date - accept YYYY-MM-DD or ISO datetime
        const date = new Date(val);
        return !isNaN(date.getTime());
      },
      {
        message:
          "dateTo must be a valid date string (YYYY-MM-DD or ISO format)",
      }
    )
    .optional(),
  // Accept both string and array for flagged parameter
  // Express may send single value as string or multiple values as array
  flagged: z
    .union([
      z.enum(["high", "medium", "low"]),
      z.array(z.enum(["high", "medium", "low"])),
    ])
    .optional()
    .transform((val) => {
      // Normalize to array: if string, convert to array; if already array, return as-is
      if (!val) return undefined;
      return Array.isArray(val) ? val : [val];
    }),
  page: z.coerce.number().min(1).default(1).optional(),
  pageSize: z.coerce.number().min(1).max(100).default(20).optional(),
  sortBy: z
    .enum(["dateTime", "score", "flag", "company", "project", "agent"])
    .optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});
