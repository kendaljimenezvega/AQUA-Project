import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useUploadProgress } from "../useUploadProgress";
import { ingestAudio } from "@/api/audio";
import type { SelectedFile, MetadataValues } from "../../types";
import type { Agent, Project } from "@/types";

vi.mock("@/api/audio", () => ({
  ingestAudio: vi.fn(),
}));

vi.mock("../../utils/file-transform", () => ({
  transformFilesForImportModal: vi.fn((files) =>
    files.map((f: any) => ({
      id: f.id,
      callDate: "2024-01-01",
      duration: "00:05:00",
      agent: "Test Agent",
      project: "Test Project",
      status: "Ready" as const,
    }))
  ),
}));

describe("useUploadProgress", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should initialize with correct default state", () => {
    const { result } = renderHook(() => useUploadProgress());

    expect(result.current.uploading).toBe(false);
    expect(result.current.uploadError).toBe(null);
  });

  it("should reset state when modal closes", () => {
    const { result } = renderHook(() => useUploadProgress());

    act(() => {
      result.current.setModalOpen(true);
    });

    act(() => {
      result.current.setModalOpen(false);
    });

    expect(result.current.uploading).toBe(false);
    expect(result.current.uploadError).toBe(null);
  });

  // Note: updateFileProgress is an internal function and not exported
  // It's tested indirectly through uploadFiles

  it("should handle upload with no valid files", async () => {
    const { result } = renderHook(() => useUploadProgress());
    const setSelectedFiles = vi.fn();
    const getFileMetadata = vi.fn(() => ({
      agentId: null,
      companyId: null,
      projectId: null,
    }));

    act(() => {
      result.current.setModalOpen(true);
    });

    let uploadResult: any;
    await act(async () => {
      uploadResult = await result.current.uploadFiles(
        [],
        getFileMetadata,
        false,
        [],
        [],
        setSelectedFiles
      );
    });

    expect(uploadResult.success).toBe(false);
    expect(uploadResult.error).toBe("No valid files");
    expect(result.current.uploadError).toBe(
      "Please select at least one valid file to upload."
    );
  });

  it("should upload files successfully", async () => {
    const { result } = renderHook(() => useUploadProgress());
    const setSelectedFiles = vi.fn();
    const getFileMetadata = vi.fn(() => ({
      agentId: "1",
      companyId: "1",
      projectId: "1",
    }));

    const mockFile: SelectedFile = {
      id: "file-1",
      file: new File(["content"], "test.mp3", { type: "audio/mpeg" }),
      validation: { valid: true },
      duration: 100,
      status: "queued",
      progress: 0,
    };

    vi.mocked(ingestAudio).mockResolvedValue({
      transactionId: "txn-123",
      totalFiles: 1,
      successful: 1,
      failed: 0,
      results: [
        {
          fileName: "test.mp3",
          callId: "call-123",
          transactionId: "txn-123",
        },
      ],
      errors: [],
    } as any);

    act(() => {
      result.current.setModalOpen(true);
    });

    let uploadResult: any;
    await act(async () => {
      uploadResult = await result.current.uploadFiles(
        [mockFile],
        getFileMetadata,
        false,
        [{ id: "1", firstname: "Agent", lastname: "1" }] as Agent[],
        [{ id: "1", name: "Project 1" }] as Project[],
        setSelectedFiles
      );
    });

    await waitFor(() => {
      expect(result.current.uploading).toBe(false);
    });

    expect(uploadResult.success).toBe(true);
    expect(uploadResult.importFiles).toBeDefined();
    expect(ingestAudio).toHaveBeenCalled();
  });

  it("should handle upload errors", async () => {
    const { result } = renderHook(() => useUploadProgress());
    const setSelectedFiles = vi.fn();
    const getFileMetadata = vi.fn(() => ({
      agentId: "1",
      companyId: "1",
      projectId: "1",
    }));

    const mockFile: SelectedFile = {
      id: "file-1",
      file: new File(["content"], "test.mp3", { type: "audio/mpeg" }),
      validation: { valid: true },
      duration: 100,
      status: "queued",
      progress: 0,
    };

    vi.mocked(ingestAudio).mockRejectedValue(new Error("Upload failed"));

    act(() => {
      result.current.setModalOpen(true);
    });

    let uploadResult: any;
    await act(async () => {
      uploadResult = await result.current.uploadFiles(
        [mockFile],
        getFileMetadata,
        false,
        [],
        [],
        setSelectedFiles
      );
    });

    await waitFor(() => {
      expect(result.current.uploading).toBe(false);
    });

    expect(uploadResult.success).toBe(false);
    expect(result.current.uploadError).toBeDefined();
  });

  it("should apply metadata to all files when applyMetadataToAll is true", async () => {
    const { result } = renderHook(() => useUploadProgress());
    const setSelectedFiles = vi.fn();
    const globalMetadata: MetadataValues = {
      agentId: "1",
      companyId: "1",
      projectId: "1",
    };

    const mockFiles: SelectedFile[] = [
      {
        id: "file-1",
        file: new File(["content"], "test1.mp3", { type: "audio/mpeg" }),
        validation: { valid: true },
        duration: 100,
        status: "queued",
        progress: 0,
      },
      {
        id: "file-2",
        file: new File(["content"], "test2.mp3", { type: "audio/mpeg" }),
        validation: { valid: true },
        duration: 100,
        status: "queued",
        progress: 0,
      },
    ];

    vi.mocked(ingestAudio).mockResolvedValue({
      transactionId: "txn-123",
      totalFiles: 2,
      successful: 2,
      failed: 0,
      results: [
        {
          fileName: "test1.mp3",
          callId: "call-123",
          transactionId: "txn-123",
        },
        {
          fileName: "test2.mp3",
          callId: "call-124",
          transactionId: "txn-123",
        },
      ],
      errors: [],
    } as any);

    act(() => {
      result.current.setModalOpen(true);
    });

    const getFileMetadata = vi.fn((fileId: string) => {
      // When applyMetadataToAll is true, all files should use global metadata
      return globalMetadata;
    });

    await act(async () => {
      await result.current.uploadFiles(
        mockFiles,
        getFileMetadata,
        true, // applyMetadataToAll
        [{ id: "1", firstname: "Agent", lastname: "1" }] as Agent[],
        [{ id: "1", name: "Project 1" }] as Project[],
        setSelectedFiles
      );
    });

    // When applyMetadataToAll is true, ingestAudio is called once with all files
    expect(ingestAudio).toHaveBeenCalledTimes(1);
    expect(getFileMetadata).toHaveBeenCalled();
  });
});

