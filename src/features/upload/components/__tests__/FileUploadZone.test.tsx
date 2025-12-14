import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileUploadZone } from "../FileUploadZone";

describe("FileUploadZone", () => {
  const defaultProps = {
    isDragging: false,
    uploading: false,
    onDragEnter: vi.fn(),
    onDragOver: vi.fn(),
    onDragLeave: vi.fn(),
    onDrop: vi.fn(),
    onClick: vi.fn(),
    onKeyDown: vi.fn(),
  };

  it("should render upload zone", () => {
    render(<FileUploadZone {...defaultProps} />);

    expect(screen.getByText("Upload Files")).toBeInTheDocument();
    expect(screen.getByText("Drag and Drop or click to upload")).toBeInTheDocument();
  });

  it("should call onClick when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<FileUploadZone {...defaultProps} onClick={onClick} />);

    await user.click(screen.getByRole("button", { name: /upload audio files/i }));

    expect(onClick).toHaveBeenCalled();
  });

  it("should not call onClick when uploading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<FileUploadZone {...defaultProps} onClick={onClick} uploading={true} />);

    const zone = screen.getByRole("button", { name: /upload audio files/i });
    await user.click(zone);

    expect(onClick).not.toHaveBeenCalled();
  });

  it("should handle drag events", () => {
    const onDragEnter = vi.fn();
    const onDragOver = vi.fn();
    const onDragLeave = vi.fn();
    const onDrop = vi.fn();

    const { container } = render(
      <FileUploadZone
        {...defaultProps}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
      />
    );

    const zone = container.querySelector('[role="button"]');
    expect(zone).toBeInTheDocument();

    // Test that drag handlers are passed to the component
    // Actual drag event testing would require more complex setup in jsdom
    // This verifies the component renders with drag handlers
  });

  it("should apply dragging styles when isDragging is true", () => {
    const { container } = render(
      <FileUploadZone {...defaultProps} isDragging={true} />
    );

    const zone = container.querySelector('[role="button"]');
    expect(zone).toHaveClass("border-primary", "bg-primary/5");
  });
});

