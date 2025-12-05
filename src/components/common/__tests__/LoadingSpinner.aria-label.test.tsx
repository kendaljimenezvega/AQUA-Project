import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LoadingSpinner } from "../LoadingSpinner";

describe("LoadingSpinner - ARIA Label", () => {
  it("should have aria-label='Loading'", () => {
    render(<LoadingSpinner />);
    const spinner = screen.getByLabelText("Loading");
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveAttribute("role", "status");
  });

  it("should have sr-only text for screen readers", () => {
    render(<LoadingSpinner />);
    const srText = screen.getByText("Loading...");
    expect(srText).toBeInTheDocument();
    expect(srText).toHaveClass("sr-only");
  });
});


