import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getCurrentUserProfile } from "../profile";
import { apiClient } from "../client";
import type { UserProfile } from "@/types/user";

// Mock the API client
vi.mock("../client", () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

// Mock endpoints
vi.mock("../endpoints", () => ({
  endpoints: {
    profile: () => "/api/v1/profile",
  },
}));

describe("Profile API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("getCurrentUserProfile", () => {
    it("should fetch user profile successfully", async () => {
      const mockProfile: UserProfile = {
        id: "1",
        name: "Demo",
        lastName: "User",
        role: {
          id: "6",
          name: "Quality Control Analyst",
          permissions: ["upload", "reviewcalls", "score"],
        },
      };

      const mockResponse = {
        data: {
          data: mockProfile,
        },
      };

      vi.mocked(apiClient.get).mockResolvedValue(mockResponse as never);

      const result = await getCurrentUserProfile();

      expect(apiClient.get).toHaveBeenCalledWith("/api/v1/profile");
      expect(result).toEqual(mockProfile);
    });

    it("should handle API errors", async () => {
      const error = new Error("Network error");
      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(getCurrentUserProfile()).rejects.toThrow("Network error");
    });

    it("should handle 404 response (endpoint not available)", async () => {
      const error = {
        response: {
          status: 404,
          data: {
            error: {
              code: "NOT_FOUND",
              message: "Endpoint not found",
            },
          },
        },
      };

      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(getCurrentUserProfile()).rejects.toEqual(error);
    });

    it("should handle 501 response (endpoint not implemented)", async () => {
      const error = {
        response: {
          status: 501,
          data: {
            error: {
              code: "NOT_IMPLEMENTED",
              message: "Not implemented",
            },
          },
        },
      };

      vi.mocked(apiClient.get).mockRejectedValue(error);

      await expect(getCurrentUserProfile()).rejects.toEqual(error);
    });
  });
});

