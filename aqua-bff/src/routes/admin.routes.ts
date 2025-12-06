/**
 * Admin Routes
 * BFF endpoints for managing companies, teams, projects, and agents
 */

import { Router, Request, Response } from "express";
import { z } from "zod";
import { adminService } from "../services/admin.service";
import { validateRequest } from "../middleware/validation.middleware";
import { requireRole } from "../middleware/role.middleware";
import {
  createCompanySchema,
  createTeamSchema,
  createProjectSchema,
  createAgentSchema,
  updateCompanySchema,
  updateTeamSchema,
  updateProjectSchema,
  updateAgentSchema,
} from "../schemas/admin.schema";
import { logger } from "../utils/logger";

const router = Router();

// Apply role check to all admin routes
router.use(requireRole("Entity Administrator", "Super Admin"));

// ============================================================================
// COMPANIES
// ============================================================================

router.get(
  "/api/v1/admin/companies",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const companies = await adminService.getCompanies();
      res.json({ data: companies, meta: { count: companies.length } });
    } catch (error) {
      logger.error({ err: error }, "Failed to get companies");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.get(
  "/api/v1/admin/companies/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await adminService.getCompanyById(req.params.id);
      res.json({ data: company });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, companyId: req.params.id },
        "Failed to get company"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.post(
  "/api/v1/admin/companies",
  validateRequest({ body: createCompanySchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await adminService.createCompany(req.body);
      res
        .status(201)
        .json({ data: company, message: "Company created successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      logger.error({ err: error }, "Failed to create company");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.put(
  "/api/v1/admin/companies/:id",
  validateRequest({ body: updateCompanySchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const company = await adminService.updateCompany(req.params.id, req.body);
      res.json({ data: company, message: "Company updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, companyId: req.params.id },
        "Failed to update company"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.delete(
  "/api/v1/admin/companies/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      await adminService.deleteCompany(req.params.id);
      res.json({ success: true, message: "Company deleted successfully" });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, companyId: req.params.id },
        "Failed to delete company"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// ============================================================================
// TEAMS
// ============================================================================

router.get(
  "/api/v1/admin/teams",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const teams = await adminService.getTeams();
      res.json({ data: teams, meta: { count: teams.length } });
    } catch (error) {
      logger.error({ err: error }, "Failed to get teams");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.get(
  "/api/v1/admin/teams/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const team = await adminService.getTeamById(req.params.id);
      res.json({ data: team });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error({ err: error, teamId: req.params.id }, "Failed to get team");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.post(
  "/api/v1/admin/teams",
  validateRequest({ body: createTeamSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const team = await adminService.createTeam(req.body);
      res
        .status(201)
        .json({ data: team, message: "Team created successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      logger.error({ err: error }, "Failed to create team");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.put(
  "/api/v1/admin/teams/:id",
  validateRequest({ body: updateTeamSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const team = await adminService.updateTeam(req.params.id, req.body);
      res.json({ data: team, message: "Team updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, teamId: req.params.id },
        "Failed to update team"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.delete(
  "/api/v1/admin/teams/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      await adminService.deleteTeam(req.params.id);
      res.json({ success: true, message: "Team deleted successfully" });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, teamId: req.params.id },
        "Failed to delete team"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// ============================================================================
// PROJECTS
// ============================================================================

router.get(
  "/api/v1/admin/projects",
  async (_req: Request, res: Response): Promise<void> => {
    try {
      const projects = await adminService.getProjects();
      res.json({ data: projects, meta: { count: projects.length } });
    } catch (error) {
      logger.error({ err: error }, "Failed to get projects");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.get(
  "/api/v1/admin/projects/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const project = await adminService.getProjectById(req.params.id);
      res.json({ data: project });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, projectId: req.params.id },
        "Failed to get project"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.post(
  "/api/v1/admin/projects",
  validateRequest({ body: createProjectSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const project = await adminService.createProject(req.body);
      res
        .status(201)
        .json({ data: project, message: "Project created successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      logger.error({ err: error }, "Failed to create project");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.put(
  "/api/v1/admin/projects/:id",
  validateRequest({ body: updateProjectSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const project = await adminService.updateProject(req.params.id, req.body);
      res.json({ data: project, message: "Project updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, projectId: req.params.id },
        "Failed to update project"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.delete(
  "/api/v1/admin/projects/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      await adminService.deleteProject(req.params.id);
      res.json({ success: true, message: "Project deleted successfully" });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, projectId: req.params.id },
        "Failed to delete project"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

// ============================================================================
// AGENTS
// ============================================================================

router.get(
  "/api/v1/admin/agents",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { teamId, companyId } = req.query;
      const agents = await adminService.getAgents({
        teamId: teamId as string | undefined,
        companyId: companyId as string | undefined,
      });
      res.json({ data: agents, meta: { count: agents.length } });
    } catch (error) {
      logger.error({ err: error }, "Failed to get agents");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.get(
  "/api/v1/admin/agents/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const agent = await adminService.getAgentById(req.params.id);
      res.json({ data: agent });
    } catch (error) {
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, agentId: req.params.id },
        "Failed to get agent"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.post(
  "/api/v1/admin/agents",
  validateRequest({ body: createAgentSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const agent = await adminService.createAgent(req.body);
      res
        .status(201)
        .json({ data: agent, message: "Agent created successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      logger.error({ err: error }, "Failed to create agent");
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.put(
  "/api/v1/admin/agents/:id",
  validateRequest({ body: updateAgentSchema }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const agent = await adminService.updateAgent(req.params.id, req.body);
      res.json({ data: agent, message: "Agent updated successfully" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          error: { code: "VALIDATION_ERROR", message: "Invalid request data" },
          details: error.errors,
        });
        return;
      }
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }
      logger.error(
        { err: error, agentId: req.params.id },
        "Failed to update agent"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

router.delete(
  "/api/v1/admin/agents/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      await adminService.deleteAgent(req.params.id);
      res.json({ success: true, message: "Agent deleted successfully" });
    } catch (error) {
      // Check by name to avoid instanceof issues with mocked modules
      if (error instanceof Error && error.name === "ConflictError") {
        res.status(409).json({
          error: { code: "CONFLICT", message: error.message },
        });
        return;
      }

      // Handle 404 - agent not found
      if (error instanceof Error && error.message.includes("not found")) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: error.message },
        });
        return;
      }

      logger.error(
        { err: error, agentId: req.params.id },
        "Failed to delete agent"
      );
      res.status(500).json({
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
);

export default router;
