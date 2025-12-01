import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorDisplay } from "./ErrorDisplay";

describe("ErrorDisplay", () => {
  it("renders error message", () => {
    render(<ErrorDisplay message="Test error message" />);
    expect(screen.getByText("Test error message")).toBeInTheDocument();
  });

  it("renders default message when no message provided", () => {
    render(<ErrorDisplay />);
    expect(screen.getByText(/unexpected error occurred/i)).toBeInTheDocument();
  });

  it("renders retry button when onRetry provided", () => {
    const onRetry = vi.fn();
    render(<ErrorDisplay message="Error" onRetry={onRetry} />);
    expect(
      screen.getByRole("button", { name: /try again/i })
    ).toBeInTheDocument();
  });

  it("calls onRetry when retry button is clicked", () => {
    const onRetry = vi.fn();
    render(<ErrorDisplay message="Error" onRetry={onRetry} />);
    const retryButton = screen.getByRole("button", { name: /try again/i });
    retryButton.click();
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
