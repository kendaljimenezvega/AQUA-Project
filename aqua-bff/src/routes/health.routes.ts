import { Router, Request, Response } from "express";
import type { HealthResponse } from "../types";
import { jsonServerClient } from "../clients/json-server.client";
import { mockApiClient } from "../clients/mock-api.client";
import { logger } from "../utils/logger";

const router = Router();

/**
 * GET /health
 * Health check endpoint with dependency status
 */
router.get("/health", async (_req: Request, res: Response): Promise<void> => {
  const health: HealthResponse & {
    dependencies?: {
      jsonServer: "ok" | "degraded" | "down";
      mockApi: "ok" | "degraded" | "down";
    };
  } = {
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    dependencies: {
      jsonServer: "ok",
      mockApi: "ok",
    },
  };

  // Check JSON Server connectivity
  try {
    await jsonServerClient.getCompanies();
    health.dependencies!.jsonServer = "ok";
  } catch (error) {
    logger.warn({ err: error }, "JSON Server health check failed");
    health.dependencies!.jsonServer = "degraded";
    health.status = "degraded";
  }

  // Check .NET Mock API connectivity
  try {
    await mockApiClient.getAudios();
    health.dependencies!.mockApi = "ok";
  } catch (error) {
    logger.warn({ err: error }, ".NET Mock API health check failed");
    health.dependencies!.mockApi = "degraded";
    health.status = "degraded";
  }

  // Always return 200 if BFF is running, even if dependencies are degraded
  // The degraded status is indicated in the response body
  res.status(200).json(health);
});

export default router;
