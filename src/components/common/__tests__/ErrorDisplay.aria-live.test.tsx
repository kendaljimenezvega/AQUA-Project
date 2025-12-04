import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorDisplay } from "../ErrorDisplay";

describe("ErrorDisplay ARIA Live Regions", () => {
  it("should have role='alert' for error messages", () => {
    render(<ErrorDisplay message="Test error message" />);
    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Test error message");
  });

  it("should have aria-live='assertive' for error messages", () => {
    render(<ErrorDisplay message="Test error message" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("aria-live", "assertive");
  });

  it("should hide decorative icon from screen readers", () => {
    render(<ErrorDisplay message="Test error message" />);
    const icon = document.querySelector('[aria-hidden="true"]');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute("aria-hidden", "true");
  });
});

