/**
 * Upload Validation Schemas
 * Zod schemas for validating upload requests
 */

import { z } from 'zod';

/**
 * Schema for upload metadata (agentId, companyId, projectId)
 */
export const uploadMetadataSchema = z.object({
  agentId: z.string().min(1, 'agentId is required'),
  companyId: z.string().min(1, 'companyId is required'),
  projectId: z.string().min(1, 'projectId is required'),
});

/**
 * Schema for transaction ID path parameter
 */
export const transactionIdParamSchema = z.object({
  transactionId: z.string().min(1, 'transactionId is required'),
});

export type UploadMetadataInput = z.infer<typeof uploadMetadataSchema>;
export type TransactionIdParam = z.infer<typeof transactionIdParamSchema>;





