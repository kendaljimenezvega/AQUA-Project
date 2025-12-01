/**
 * Reference Data Routes
 * BFF endpoints for reference data (companies, teams, projects, agents, roles)
 */

import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as referenceService from '../services/reference.service';
import { validateRequest } from '../middleware/validation.middleware';

const router = Router();

/**
 * Query parameter validation schema
 * Currently no query params needed, but ready for future use
 */
const querySchema = z.object({
  // Future query params can be added here
  // e.g., page: z.string().optional(),
  //      page_size: z.string().optional(),
});

/**
 * GET /api/v1/companies
 * Get all companies
 */
router.get(
    '/api/v1/companies',
    validateRequest({ query: querySchema }),
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await referenceService.getCompanies();
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

/**
 * GET /api/v1/teams
 * Get all teams
 */
router.get(
    '/api/v1/teams',
    validateRequest({ query: querySchema }),
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await referenceService.getTeams();
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

/**
 * GET /api/v1/projects
 * Get all projects
 */
router.get(
    '/api/v1/projects',
    validateRequest({ query: querySchema }),
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await referenceService.getProjects();
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

/**
 * GET /api/v1/agents
 * Get all agents
 */
router.get(
    '/api/v1/agents',
    validateRequest({ query: querySchema }),
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await referenceService.getAgents();
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

/**
 * GET /api/v1/roles
 * Get all roles
 */
router.get(
    '/api/v1/roles',
    validateRequest({ query: querySchema }),
    async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const result = await referenceService.getRoles();
        res.json(result);
      } catch (error) {
        next(error);
      }
    }
  );

export default router;

