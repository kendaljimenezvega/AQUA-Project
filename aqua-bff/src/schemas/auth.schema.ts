/**
 * Auth Validation Schemas
 * Zod schemas for validating auth requests
 */

import { z } from 'zod';

/**
 * Schema for selecting a role (mock login)
 */
export const selectRoleSchema = z.object({
  roleId: z.string().min(1, 'Role ID is required'),
  userId: z.string().optional(),
});

export type SelectRoleInput = z.infer<typeof selectRoleSchema>;





