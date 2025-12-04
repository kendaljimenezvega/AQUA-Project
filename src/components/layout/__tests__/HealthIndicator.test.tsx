import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { HealthIndicator } from "../HealthIndicator";
import * as healthApi from "@/api/health";
import type { HealthResponse } from "@/api/health";

// Mock the health API
vi.mock("@/api/health", () => ({
  getHealth: vi.fn(),
}));

describe("HealthIndicator", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should display loading state initially", () => {
    vi.mocked(healthApi.getHealth).mockImplementation(
      () =>
        new Promise<HealthResponse>(() => {
          // Never resolve to test loading state
        })
    );

    render(<HealthIndicator />);

    // Should show loading state immediately
    expect(screen.getByText("Checking...")).toBeInTheDocument();
  });

  it("should display 'Healthy' status when health is 'ok'", async () => {
    const mockHealth: HealthResponse = {
      status: "ok",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
      dependencies: {
        jsonServer: "ok",
        mockApi: "ok",
      },
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        expect(screen.getByText("Healthy")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Check for green indicator (emerald-500)
    const indicator = screen.getByRole("status");
    const dot = indicator.querySelector(".bg-emerald-500");
    expect(dot).toBeInTheDocument();
  });

  it("should display 'Degraded' status when health is 'degraded'", async () => {
    const mockHealth: HealthResponse = {
      status: "degraded",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
      dependencies: {
        jsonServer: "ok",
        mockApi: "degraded",
      },
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        expect(screen.getByText("Degraded")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Check for yellow indicator
    const indicator = screen.getByRole("status");
    const dot = indicator.querySelector(".bg-yellow-500");
    expect(dot).toBeInTheDocument();
  });

  it("should display 'Down' status when health is 'down'", async () => {
    const mockHealth: HealthResponse = {
      status: "down",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "unknown",
      dependencies: {
        jsonServer: "down",
        mockApi: "down",
      },
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        expect(screen.getByText("Down")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Check for red indicator
    const indicator = screen.getByRole("status");
    const dot = indicator.querySelector(".bg-red-500");
    expect(dot).toBeInTheDocument();
  });

  it("should have proper ARIA attributes for accessibility", async () => {
    const mockHealth: HealthResponse = {
      status: "ok",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        const status = screen.getByRole("status");
        expect(status).toHaveAttribute("aria-live", "polite");
        expect(status).toHaveAttribute("aria-label", "System health: Healthy");
      },
      { timeout: 3000 }
    );
  });

  it("should handle API errors gracefully", async () => {
    vi.mocked(healthApi.getHealth).mockRejectedValue(
      new Error("Network error")
    );

    render(<HealthIndicator />);

    await waitFor(
      () => {
        expect(screen.getByText("Down")).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Should show down status with red indicator
    const indicator = screen.getByRole("status");
    const dot = indicator.querySelector(".bg-red-500");
    expect(dot).toBeInTheDocument();
  });

  it("should display tooltip with health information", async () => {
    const mockHealth: HealthResponse = {
      status: "ok",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
      dependencies: {
        jsonServer: "ok",
        mockApi: "ok",
      },
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        const status = screen.getByRole("status");
        expect(status).toHaveAttribute("title");
        const title = status.getAttribute("title");
        expect(title).toContain("Status: ok");
        expect(title).toContain("Version: 1.0.0");
      },
      { timeout: 3000 }
    );
  });

  it("should show dependency issues in tooltip when degraded", async () => {
    const mockHealth: HealthResponse = {
      status: "degraded",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
      dependencies: {
        jsonServer: "ok",
        mockApi: "degraded",
      },
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        const status = screen.getByRole("status");
        const title = status.getAttribute("title");
        expect(title).toContain("Issues: Mock API: degraded");
      },
      { timeout: 3000 }
    );
  });

  it("should call health API on mount", async () => {
    const mockHealth: HealthResponse = {
      status: "ok",
      timestamp: "2024-01-01T00:00:00.000Z",
      version: "1.0.0",
    };

    vi.mocked(healthApi.getHealth).mockResolvedValue(mockHealth);

    render(<HealthIndicator />);

    await waitFor(
      () => {
        expect(healthApi.getHealth).toHaveBeenCalledTimes(1);
      },
      { timeout: 3000 }
    );
  });
});
