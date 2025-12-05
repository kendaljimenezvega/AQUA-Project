import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

describe("FiltersBar - Flagged Filter Checkbox List", () => {
  const mockUpdateFilter = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      filters: {},
      updateFilter: mockUpdateFilter,
    } as never);
  });

  it("should render checkbox list with High, Medium, Low options", () => {
    render(<FiltersBar />);

    expect(screen.getByLabelText("High")).toBeInTheDocument();
    expect(screen.getByLabelText("Medium")).toBeInTheDocument();
    expect(screen.getByLabelText("Low")).toBeInTheDocument();
  });

  it("should allow only one checkbox to be selected at a time", async () => {
    const user = userEvent.setup();
    render(<FiltersBar />);

    const highCheckbox = screen.getByLabelText("High");
    const mediumCheckbox = screen.getByLabelText("Medium");

    // Select High
    await user.click(highCheckbox);
    expect(highCheckbox).toBeChecked();
    expect(mediumCheckbox).not.toBeChecked();

    // Select Medium (should uncheck High)
    await user.click(mediumCheckbox);
    expect(mediumCheckbox).toBeChecked();
    expect(highCheckbox).not.toBeChecked();
  });

  it("should update filter state when checkbox is selected", async () => {
    const user = userEvent.setup();
    render(<FiltersBar />);

    const highCheckbox = screen.getByLabelText("High");
    await user.click(highCheckbox);

    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", "high");
  });

  it("should clear filter when checkbox is unchecked", async () => {
    const user = userEvent.setup();
    vi.mocked(useCallStore).mockReturnValue({
      filters: { flagged: "high" },
      updateFilter: mockUpdateFilter,
    } as never);

    render(<FiltersBar />);

    const highCheckbox = screen.getByLabelText("High");
    expect(highCheckbox).toBeChecked();

    await user.click(highCheckbox);

    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", undefined);
  });

  it("should show Clear button when a filter is selected", () => {
    vi.mocked(useCallStore).mockReturnValue({
      filters: { flagged: "medium" },
      updateFilter: mockUpdateFilter,
    } as never);

    render(<FiltersBar />);

    expect(screen.getByText("Clear")).toBeInTheDocument();
  });

  it("should clear filter when Clear button is clicked", async () => {
    const user = userEvent.setup();
    vi.mocked(useCallStore).mockReturnValue({
      filters: { flagged: "low" },
      updateFilter: mockUpdateFilter,
    } as never);

    render(<FiltersBar />);

    const clearButton = screen.getByText("Clear");
    await user.click(clearButton);

    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", undefined);
  });

  it("should correctly convert filter value to BFF format", async () => {
    const user = userEvent.setup();
    render(<FiltersBar />);

    // Test High -> high
    const highCheckbox = screen.getByLabelText("High");
    await user.click(highCheckbox);
    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", "high");

    // Test Medium -> medium
    const mediumCheckbox = screen.getByLabelText("Medium");
    await user.click(mediumCheckbox);
    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", "medium");

    // Test Low -> low
    const lowCheckbox = screen.getByLabelText("Low");
    await user.click(lowCheckbox);
    expect(mockUpdateFilter).toHaveBeenCalledWith("flagged", "low");
  });
});

