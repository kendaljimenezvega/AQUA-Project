import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useUserProfile } from "../useUserProfile";
import { getCurrentUserProfile } from "@/api/profile";
import { handleApiError } from "@/api/client";
import type { UserProfile } from "@/types/user";

// Mock the API client
vi.mock("@/api/profile", () => ({
  getCurrentUserProfile: vi.fn(),
}));

// Mock error handler
vi.mock("@/api/client", () => ({
  handleApiError: vi.fn(),
}));

describe("useUserProfile", () => {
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

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should fetch user profile successfully", async () => {
    vi.mocked(getCurrentUserProfile).mockResolvedValue(mockProfile);

    const { result } = renderHook(() => useUserProfile());

    // Initially loading
    expect(result.current.loading).toBe(true);
    expect(result.current.profile).toBe(null);
    expect(result.current.error).toBe(null);
    expect(result.current.isAvailable).toBe(true);

    // Wait for data to load
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.profile).toEqual(mockProfile);
    expect(result.current.error).toBe(null);
    expect(result.current.isAvailable).toBe(true);
    expect(getCurrentUserProfile).toHaveBeenCalledTimes(1);
  });

  it("should handle API errors", async () => {
    const mockError = new Error("Network error");
    const apiError = {
      message: "Unable to connect to server",
      code: "ECONNREFUSED",
    };

    vi.mocked(getCurrentUserProfile).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue(apiError);

    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Unable to connect to server");
    expect(result.current.profile).toBe(null);
    expect(result.current.isAvailable).toBe(true);
    expect(handleApiError).toHaveBeenCalledWith(mockError);
  });

  it("should handle 404 response (endpoint not available)", async () => {
    const mockError = {
      response: {
        status: 404,
      },
    };

    vi.mocked(getCurrentUserProfile).mockRejectedValue(mockError);

    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isAvailable).toBe(false);
    expect(result.current.error).toBe(null); // No error shown, component hidden
    expect(result.current.profile).toBe(null);
  });

  it("should handle 501 response (endpoint not implemented)", async () => {
    const mockError = {
      response: {
        status: 501,
      },
    };

    vi.mocked(getCurrentUserProfile).mockRejectedValue(mockError);

    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.isAvailable).toBe(false);
    expect(result.current.error).toBe(null); // No error shown, component hidden
    expect(result.current.profile).toBe(null);
  });

  it("should handle errors with fallback message", async () => {
    const mockError = new Error("Unknown error");
    const apiError = {
      message: "",
    };

    vi.mocked(getCurrentUserProfile).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue(apiError);

    const { result } = renderHook(() => useUserProfile());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe("Failed to load profile");
    expect(result.current.profile).toBe(null);
    expect(result.current.isAvailable).toBe(true);
  });
});

