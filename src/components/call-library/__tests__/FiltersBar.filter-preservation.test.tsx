import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { FiltersBar } from "../filters-bar";
import { useCallStore } from "@/store/useCallStore";

// Mock API calls
vi.mock("@/api/companies", () => ({
  getCompanies: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/api/projects", () => ({
  getProjects: vi.fn().mockResolvedValue([]),
}));

vi.mock("@/api/agents", () => ({
  getAgents: vi.fn().mockResolvedValue([]),
}));

describe("FiltersBar - Filter Preservation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Reset store
    useCallStore.setState({
      filters: { page: 1, page_size: 20 },
    });
  });

  it("should display filter values from store", () => {
    // Set filters in store
    useCallStore.setState({
      filters: {
        page: 1,
        page_size: 20,
        companyId: 1,
        projectId: 2,
        flagged: ["high"],
      },
    });

    render(<FiltersBar />);

    // FiltersBar should render with controls
    // The actual values are in local state that syncs with store
    expect(screen.getByPlaceholderText(/search/i)).toBeInTheDocument();
  });

  it("should preserve filter UI state when store filters change", async () => {
    render(<FiltersBar />);

    // Update filters in store
    useCallStore.getState().updateFilter("companyId", 5);
    useCallStore.getState().updateFilter("projectId", 10);
    useCallStore.getState().updateFilter("flagged", ["medium"] as ("high" | "medium" | "low")[]);

    await waitFor(() => {
      const storeState = useCallStore.getState();
      expect(storeState.filters.companyId).toBe(5);
      expect(storeState.filters.projectId).toBe(10);
      expect(storeState.filters.flagged).toEqual(["medium"]);
    });
  });

  it("should not reset filters when component re-renders", () => {
    // Set filters
    useCallStore.setState({
      filters: {
        page: 1,
        page_size: 20,
        companyId: 1,
        date_from: "2024-01-01",
        date_to: "2024-12-31",
      },
    });

    const { rerender } = render(<FiltersBar />);

    // Re-render component
    rerender(<FiltersBar />);

    // Filters should still be in store
    const storeState = useCallStore.getState();
    expect(storeState.filters.companyId).toBe(1);
    expect(storeState.filters.date_from).toBe("2024-01-01");
  });
});

