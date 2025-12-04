import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getHealth } from "../health";
import { apiClient } from "../client";
import type { HealthResponse } from "../health";

// Mock the API client
vi.mock("../client", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe("Health API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getHealth", () => {
    it("should fetch health status successfully with 'ok' status", async () => {
      const mockResponse: HealthResponse = {
        status: "ok",
        timestamp: "2024-01-01T00:00:00.000Z",
        version: "1.0.0",
        dependencies: {
          jsonServer: "ok",
          mockApi: "ok",
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getHealth();

      expect(apiClient.get).toHaveBeenCalledWith("/health");
      expect(result).toEqual(mockResponse);
      expect(result.status).toBe("ok");
    });

    it("should fetch health status with 'degraded' status", async () => {
      const mockResponse: HealthResponse = {
        status: "degraded",
        timestamp: "2024-01-01T00:00:00.000Z",
        version: "1.0.0",
        dependencies: {
          jsonServer: "ok",
          mockApi: "degraded",
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getHealth();

      expect(apiClient.get).toHaveBeenCalledWith("/health");
      expect(result).toEqual(mockResponse);
      expect(result.status).toBe("degraded");
    });

    it("should handle API errors gracefully and return 'down' status", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      const result = await getHealth();

      expect(apiClient.get).toHaveBeenCalledWith("/health");
      expect(result.status).toBe("down");
      expect(result.version).toBe("unknown");
      expect(result.dependencies).toEqual({
        jsonServer: "down",
        mockApi: "down",
      });
    });

    it("should handle health response without dependencies", async () => {
      const mockResponse: HealthResponse = {
        status: "ok",
        timestamp: "2024-01-01T00:00:00.000Z",
        version: "1.0.0",
      };

      vi.mocked(apiClient.get).mockResolvedValue({
        data: mockResponse,
      } as never);

      const result = await getHealth();

      expect(result).toEqual(mockResponse);
      expect(result.dependencies).toBeUndefined();
    });

    it("should handle connection refused errors", async () => {
      const error = { code: "ECONNREFUSED", message: "Connection refused" };
      vi.mocked(apiClient.get).mockRejectedValue(error);

      const result = await getHealth();

      expect(result.status).toBe("down");
      expect(result.version).toBe("unknown");
    });
  });
});

