import { z } from 'zod'

/**
 * Validation schemas using Zod
 */

export const emailSchema = z.string().email('Invalid email address')

export const phoneSchema = z.string().regex(/^[\d\s\-+()]+$/, 'Invalid phone number')

export const uuidSchema = z.string().uuid('Invalid UUID format')

export const transactionIdSchema = uuidSchema

export const callIdSchema = uuidSchema

