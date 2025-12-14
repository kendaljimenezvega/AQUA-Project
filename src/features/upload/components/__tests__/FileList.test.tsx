import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { FileList } from "../FileList";
import type { SelectedFile } from "../../types";

describe("FileList", () => {
  const mockFiles: SelectedFile[] = [
    {
      file: new File(["content1"], "test1.mp3", { type: "audio/mpeg" }),
      id: "file1",
      validation: { valid: true },
      duration: 120,
      status: "queued",
      progress: 0,
    },
    {
      file: new File(["content2"], "test2.mp3", { type: "audio/mpeg" }),
      id: "file2",
      validation: { valid: true },
      duration: 180,
      status: "processing",
      progress: 50,
    },
  ];

  const defaultProps = {
    selectedFiles: mockFiles,
    applyMetadataToAll: true,
    uploading: false,
    onEditMetadata: vi.fn(),
    onRetryFile: vi.fn(),
    onRemoveFile: vi.fn(),
  };

  it("should render file list with files", () => {
    render(<FileList {...defaultProps} />);

    expect(screen.getByText("Files Selected:")).toBeInTheDocument();
    expect(screen.getByText("test1.mp3")).toBeInTheDocument();
    expect(screen.getByText("test2.mp3")).toBeInTheDocument();
  });

  it("should return null when no files", () => {
    const { container } = render(
      <FileList {...defaultProps} selectedFiles={[]} />
    );

    expect(container.firstChild).toBeNull();
  });

  it("should display file information correctly", () => {
    render(<FileList {...defaultProps} />);

    // Check file names are displayed
    expect(screen.getByText("test1.mp3")).toBeInTheDocument();
    expect(screen.getByText("test2.mp3")).toBeInTheDocument();
  });

  it("should call onRemoveFile when remove button is clicked", async () => {
    const user = userEvent.setup();
    const onRemoveFile = vi.fn();

    render(<FileList {...defaultProps} onRemoveFile={onRemoveFile} />);

    const removeButtons = screen.getAllByLabelText(/remove/i);
    await user.click(removeButtons[0]);

    expect(onRemoveFile).toHaveBeenCalledWith("file1");
  });

  it("should show edit button when applyMetadataToAll is false", () => {
    render(<FileList {...defaultProps} applyMetadataToAll={false} />);

    const editButtons = screen.getAllByLabelText(/edit metadata/i);
    expect(editButtons.length).toBeGreaterThan(0);
  });

  it("should not show edit button when applyMetadataToAll is true", () => {
    render(<FileList {...defaultProps} applyMetadataToAll={true} />);

    const editButtons = screen.queryAllByLabelText(/edit metadata/i);
    expect(editButtons.length).toBe(0);
  });

  it("should show retry button for failed files", () => {
    const failedFile: SelectedFile = {
      file: new File(["content"], "failed.mp3", { type: "audio/mpeg" }),
      id: "file3",
      validation: { valid: false, error: "Validation failed" },
      duration: null,
      status: "failed",
      progress: 0,
    };

    render(
      <FileList
        {...defaultProps}
        selectedFiles={[...mockFiles, failedFile]}
      />
    );

    const retryButton = screen.getByLabelText(/retry upload/i);
    expect(retryButton).toBeInTheDocument();
  });
});

