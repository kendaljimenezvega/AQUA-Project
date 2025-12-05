import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { FiltersBar } from "../filters-bar";
import { useCallStore } from "@/store/useCallStore";

// Mock the store
vi.mock("@/store/useCallStore");

describe("FiltersBar - Search Input Display (FR3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useCallStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      filters: {},
      updateFilter: vi.fn(),
    });
  });

  it("should render search input per Figma design (even though API doesn't support it)", () => {
    render(<FiltersBar />);

    const searchInput = screen.getByPlaceholderText(/search by id/i);
    expect(searchInput).toBeInTheDocument();
  });

  it("should render date filter", () => {
    render(<FiltersBar />);

    const dateFilter = screen.getByPlaceholderText(/today/i);
    expect(dateFilter).toBeInTheDocument();
  });

  it("should render flag filter", () => {
    render(<FiltersBar />);

    const flagFilter = screen.getByPlaceholderText(/all flags/i);
    expect(flagFilter).toBeInTheDocument();
  });

  it("should render score filter", () => {
    render(<FiltersBar />);

    const scoreFilter = screen.getByPlaceholderText(/score/i);
    expect(scoreFilter).toBeInTheDocument();
  });
});

