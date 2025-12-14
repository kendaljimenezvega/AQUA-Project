import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { useUploadMetadata } from "../useUploadMetadata";

// Mock API calls
vi.mock("@/api/agents", () => ({
  getAgents: vi.fn().mockResolvedValue([
    { id: "agent1", firstname: "John", lastname: "Doe" },
    { id: "agent2", firstname: "Jane", lastname: "Smith" },
  ]),
}));

vi.mock("@/api/companies", () => ({
  getCompanies: vi.fn().mockResolvedValue([
    { id: "company1", name: "Company A" },
    { id: "company2", name: "Company B" },
  ]),
}));

vi.mock("@/api/projects", () => ({
  getProjects: vi.fn().mockResolvedValue([
    { id: "project1", name: "Project X" },
    { id: "project2", name: "Project Y" },
  ]),
}));

describe("useUploadMetadata", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should initialize with default values", () => {
    const { result } = renderHook(() => useUploadMetadata(false));

    expect(result.current.applyMetadataToAll).toBe(true);
    expect(result.current.globalMetadata).toEqual({
      agentId: null,
      companyId: null,
      projectId: null,
    });
    expect(result.current.fileMetadata).toEqual({});
    expect(result.current.agents).toEqual([]);
    expect(result.current.companies).toEqual([]);
    expect(result.current.projects).toEqual([]);
    expect(result.current.loadingMetadata).toBe(false);
    expect(result.current.editingFileId).toBeNull();
  });

  it("should load metadata when modal opens", async () => {
    const { result, rerender } = renderHook(
      (props) => useUploadMetadata(props.open),
      {
        initialProps: { open: false },
      }
    );

    // Open modal
    rerender({ open: true });

    await waitFor(() => {
      expect(result.current.loadingMetadata).toBe(false);
    });

    expect(result.current.agents.length).toBeGreaterThan(0);
    expect(result.current.companies.length).toBeGreaterThan(0);
    expect(result.current.projects.length).toBeGreaterThan(0);
  });

  it("should update global metadata", () => {
    const { result } = renderHook(() => useUploadMetadata(false));

    act(() => {
      result.current.setGlobalMetadata({
        agentId: "agent1",
        companyId: "company1",
        projectId: "project1",
      });
    });

    expect(result.current.globalMetadata).toEqual({
      agentId: "agent1",
      companyId: "company1",
      projectId: "project1",
    });
  });

  it("should get file metadata correctly", () => {
    const { result } = renderHook(() => useUploadMetadata(false));

    // With applyMetadataToAll = true, should return global metadata
    act(() => {
      result.current.setGlobalMetadata({
        agentId: "agent1",
        companyId: "company1",
        projectId: "project1",
      });
    });

    expect(result.current.getFileMetadata("file1")).toEqual({
      agentId: "agent1",
      companyId: "company1",
      projectId: "project1",
    });

    // With applyMetadataToAll = false, should return file-specific metadata
    act(() => {
      result.current.setApplyMetadataToAll(false);
      result.current.handleSaveFileMetadata("file1", {
        agentId: "agent2",
        companyId: "company2",
        projectId: "project2",
      });
    });

    expect(result.current.getFileMetadata("file1")).toEqual({
      agentId: "agent2",
      companyId: "company2",
      projectId: "project2",
    });
  });

  it("should reset state when modal closes", () => {
    const { result, rerender } = renderHook(
      (props) => useUploadMetadata(props.open),
      {
        initialProps: { open: true },
      }
    );

    act(() => {
      result.current.setGlobalMetadata({
        agentId: "agent1",
        companyId: "company1",
        projectId: "project1",
      });
      result.current.setEditingFileId("file1");
    });

    // Close modal
    rerender({ open: false });

    expect(result.current.applyMetadataToAll).toBe(true);
    expect(result.current.globalMetadata).toEqual({
      agentId: null,
      companyId: null,
      projectId: null,
    });
    expect(result.current.fileMetadata).toEqual({});
    expect(result.current.editingFileId).toBeNull();
  });
});

