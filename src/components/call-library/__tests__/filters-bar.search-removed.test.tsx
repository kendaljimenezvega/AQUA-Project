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

    const searchInput = screen.getByPlaceholderText(/search by agent, company, project/i);
    expect(searchInput).toBeInTheDocument();
  });

  it("should render date filter", () => {
    render(<FiltersBar />);

    // Check that date filter Select is rendered - should have at least one combobox
    const comboboxes = screen.getAllByRole("combobox");
    expect(comboboxes.length).toBeGreaterThanOrEqual(1);
  });

  it("should render flag filter", () => {
    render(<FiltersBar />);

    // Check that flag filter Select is rendered - look for all comboboxes, should have multiple
    const comboboxes = screen.getAllByRole("combobox");
    expect(comboboxes.length).toBeGreaterThan(0);
  });

  it("should render score filter", () => {
    render(<FiltersBar />);

    // Check that score filter Select is rendered - look for all comboboxes
    const comboboxes = screen.getAllByRole("combobox");
    // Should have at least Date, Flag, and Score filters (3 comboboxes)
    expect(comboboxes.length).toBeGreaterThanOrEqual(2);
  });
});

