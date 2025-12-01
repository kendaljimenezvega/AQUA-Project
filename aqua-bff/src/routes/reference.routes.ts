/**
 * Reference Data Routes
 * BFF endpoints for reference data (companies, teams, projects, agents, roles)
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import * as referenceService from '../services/reference.service';
import { logger } from '../utils/logger';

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
router.get('/api/v1/companies', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate query parameters if any
    querySchema.parse(req.query);

    const result = await referenceService.getCompanies();
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors,
      });
      return;
    }

    logger.error({ err: error }, 'Failed to get companies');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/teams
 * Get all teams
 */
router.get('/api/v1/teams', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate query parameters if any
    querySchema.parse(req.query);

    const result = await referenceService.getTeams();
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors,
      });
      return;
    }

    logger.error({ err: error }, 'Failed to get teams');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/projects
 * Get all projects
 */
router.get('/api/v1/projects', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate query parameters if any
    querySchema.parse(req.query);

    const result = await referenceService.getProjects();
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors,
      });
      return;
    }

    logger.error({ err: error }, 'Failed to get projects');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/agents
 * Get all agents
 */
router.get('/api/v1/agents', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate query parameters if any
    querySchema.parse(req.query);

    const result = await referenceService.getAgents();
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors,
      });
      return;
    }

    logger.error({ err: error }, 'Failed to get agents');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * GET /api/v1/roles
 * Get all roles
 */
router.get('/api/v1/roles', async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate query parameters if any
    querySchema.parse(req.query);

    const result = await referenceService.getRoles();
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: 'Invalid query parameters',
        details: error.errors,
      });
      return;
    }

    logger.error({ err: error }, 'Failed to get roles');
    res.status(500).json({
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;

