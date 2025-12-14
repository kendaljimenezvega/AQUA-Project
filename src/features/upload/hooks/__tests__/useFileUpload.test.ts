import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useFileUpload } from "../useFileUpload";
import { validateFile } from "@/lib/validators";

// Mock getAudioDuration
vi.mock("../../utils/audio-duration", () => ({
  getAudioDuration: vi.fn().mockResolvedValue(120), // 2 minutes
}));

describe("useFileUpload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should initialize with empty selectedFiles", () => {
    const { result } = renderHook(() => useFileUpload());

    expect(result.current.selectedFiles).toEqual([]);
    expect(result.current.isDragging).toBe(false);
  });

  it("should handle file click", () => {
    const { result } = renderHook(() => useFileUpload());

    // Create a mock file input ref
    const mockClick = vi.fn();
    const mockInput = {
      click: mockClick,
      value: "",
    } as unknown as HTMLInputElement;

    act(() => {
      if (result.current.fileInputRef.current) {
        Object.assign(result.current.fileInputRef.current, mockInput);
      }
    });

    act(() => {
      result.current.handleFileClick();
    });

    // File input click should be called (if ref is set)
    // Note: In real usage, the ref would be attached to an input element
  });

  it("should handle drag enter", () => {
    const { result } = renderHook(() => useFileUpload());

    const mockEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: "file" }],
      },
    } as unknown as React.DragEvent;

    act(() => {
      result.current.handleDragEnter(mockEvent);
    });

    expect(result.current.isDragging).toBe(true);
  });

  it("should handle drag leave", () => {
    const { result } = renderHook(() => useFileUpload());

    // First enter
    const mockEnterEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
      dataTransfer: {
        items: [{ kind: "file" }],
      },
    } as unknown as React.DragEvent;

    act(() => {
      result.current.handleDragEnter(mockEnterEvent);
    });

    expect(result.current.isDragging).toBe(true);

    // Then leave
    const mockLeaveEvent = {
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    } as unknown as React.DragEvent;

    act(() => {
      result.current.handleDragLeave(mockLeaveEvent);
      result.current.handleDragLeave(mockLeaveEvent);
    });

    expect(result.current.isDragging).toBe(false);
  });

  it("should remove file when handleRemoveFile is called", () => {
    const { result } = renderHook(() => useFileUpload());

    const file1 = new File(["content1"], "test1.mp3", {
      type: "audio/mpeg",
    });
    const file2 = new File(["content2"], "test2.mp3", {
      type: "audio/mpeg",
    });

    // Add files (simulating processed files)
    act(() => {
      result.current.setSelectedFiles((prev) => [
        ...prev,
        {
          file: file1,
          id: "file1",
          validation: validateFile(file1),
          duration: 120,
          status: "queued",
          progress: 0,
        },
        {
          file: file2,
          id: "file2",
          validation: validateFile(file2),
          duration: 180,
          status: "queued",
          progress: 0,
        },
      ]);
    });

    expect(result.current.selectedFiles.length).toBe(2);

    act(() => {
      result.current.handleRemoveFile("file1");
    });

    expect(result.current.selectedFiles.length).toBe(1);
    expect(result.current.selectedFiles[0].file.name).toBe("test2.mp3");
  });

  it("should reset state when reset is called", () => {
    const { result } = renderHook(() => useFileUpload());

    const file = new File(["content"], "test.mp3", { type: "audio/mpeg" });

    act(() => {
      result.current.setSelectedFiles((prev) => [
        ...prev,
        {
          file,
          id: "file1",
          validation: validateFile(file),
          duration: 120,
          status: "queued",
          progress: 0,
        },
      ]);
      result.current.setModalOpen(true);
    });

    expect(result.current.selectedFiles.length).toBe(1);

    act(() => {
      result.current.reset();
    });

    expect(result.current.selectedFiles.length).toBe(0);
    expect(result.current.isDragging).toBe(false);
  });
});

