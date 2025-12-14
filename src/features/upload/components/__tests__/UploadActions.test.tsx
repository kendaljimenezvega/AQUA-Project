import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UploadActions } from "../UploadActions";

describe("UploadActions", () => {
  const defaultProps = {
    uploading: false,
    canUpload: true,
    onCancel: vi.fn(),
    onUpload: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render cancel and upload buttons", () => {
    render(<UploadActions {...defaultProps} />);

    expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /upload/i })).toBeInTheDocument();
  });

  it("should call onCancel when cancel button is clicked", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(<UploadActions {...defaultProps} onCancel={onCancel} />);

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    await user.click(cancelButton);

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("should call onUpload when upload button is clicked", async () => {
    const user = userEvent.setup();
    const onUpload = vi.fn();

    render(<UploadActions {...defaultProps} onUpload={onUpload} />);

    const uploadButton = screen.getByRole("button", { name: /upload/i });
    await user.click(uploadButton);

    expect(onUpload).toHaveBeenCalledTimes(1);
  });

  it("should disable cancel button when uploading", () => {
    render(<UploadActions {...defaultProps} uploading={true} />);

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    expect(cancelButton).toBeDisabled();
  });

  it("should disable upload button when canUpload is false", () => {
    render(<UploadActions {...defaultProps} canUpload={false} />);

    const uploadButton = screen.getByRole("button", { name: /upload/i });
    expect(uploadButton).toBeDisabled();
  });

  it("should enable upload button when canUpload is true and not uploading", () => {
    render(<UploadActions {...defaultProps} canUpload={true} uploading={false} />);

    const uploadButton = screen.getByRole("button", { name: /upload/i });
    expect(uploadButton).not.toBeDisabled();
  });

  it("should not call onCancel when cancel button is disabled", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();

    render(
      <UploadActions {...defaultProps} uploading={true} onCancel={onCancel} />
    );

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    expect(cancelButton).toBeDisabled();

    // Try to click disabled button (should not trigger)
    await user.click(cancelButton);

    // Click should not work on disabled button
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("should not call onUpload when upload button is disabled", async () => {
    const user = userEvent.setup();
    const onUpload = vi.fn();

    render(
      <UploadActions {...defaultProps} canUpload={false} onUpload={onUpload} />
    );

    const uploadButton = screen.getByRole("button", { name: /upload/i });
    expect(uploadButton).toBeDisabled();

    // Try to click disabled button (should not trigger)
    await user.click(uploadButton);

    // Click should not work on disabled button
    expect(onUpload).not.toHaveBeenCalled();
  });
});

