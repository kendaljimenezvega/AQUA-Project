/**
 * Admin Schema
 * Zod validation schemas for admin endpoints
 */

import { z } from 'zod';

export const createCompanySchema = z.object({
  name: z.string().min(1, 'Company name is required').max(100),
});

export const createTeamSchema = z.object({
  name: z.string().min(1, 'Team name is required').max(100),
});

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
});

export const createAgentSchema = z.object({
  firstname: z.string().min(1, 'First name is required').max(50),
  lastname: z.string().min(1, 'Last name is required').max(50),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(1, 'Phone is required').max(20),
  role: z.string().min(1, 'Role is required'),
  company: z.string().min(1, 'Company is required'),
  project: z.array(z.string()).min(1, 'At least one project is required'),
});





