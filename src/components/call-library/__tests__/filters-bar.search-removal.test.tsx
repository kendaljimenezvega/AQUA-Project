import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { FiltersBar } from "../filters-bar";
import { useCallStore } from "@/store/useCallStore";

vi.mock("@/store/useCallStore");
vi.mock("@/api/companies", () => ({
  getCompanies: vi.fn(() => Promise.resolve([])),
}));
vi.mock("@/api/projects", () => ({
  getProjects: vi.fn(() => Promise.resolve([])),
}));
vi.mock("@/api/agents", () => ({
  getAgents: vi.fn(() => Promise.resolve([])),
}));

describe("FiltersBar - Search Input Removal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      filters: {},
      updateFilter: vi.fn(),
    } as never);
  });

  it("should not render search input", () => {
    render(<FiltersBar />);

    const searchInput = screen.queryByPlaceholderText(
      /search by id, agent, keyword/i
    );
    expect(searchInput).not.toBeInTheDocument();
  });

  it("should render other filters correctly", () => {
    render(<FiltersBar />);

    // Date filter should still be present
    expect(screen.getByText(/today/i)).toBeInTheDocument();
    // Flag filter should still be present
    expect(screen.getByText(/all flags/i)).toBeInTheDocument();
    // Company filter should still be present
    expect(screen.getByText(/company/i)).toBeInTheDocument();
  });

  it("should not have search-related state", () => {
    const { container } = render(<FiltersBar />);

    // Verify no search icon exists
    const searchIcons = container.querySelectorAll(
      'svg[class*="search"], [data-testid*="search"]'
    );
    expect(searchIcons.length).toBe(0);
  });
});

