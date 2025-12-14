import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCallDetailState } from "../useCallDetailState";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";
import { calculateScores } from "@/lib/score-calculations";
import type { Call } from "@/types/call";

vi.mock("@/store/profileStore", () => ({
  useProfileStore: vi.fn(),
}));

vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(),
}));

vi.mock("@/lib/score-calculations", () => ({
  calculateScores: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));

const mockCall: Call = {
  id: "call-123",
  callId: "call-123",
  transactionId: "txn-123",
  companyId: 1,
  projectId: 1,
  agentName: "Test Agent",
  audio: "https://example.com/audio.mp3",
  audioName: "call-123.mp3",
  audioSize: 1024000,
  fileExtension: "mp3",
  processState: "done",
  processDate: "2024-01-01T10:00:00Z",
  baseCallDetails: [],
  scoreCard: {
    groups: [],
  },
  scores: {
    aiScore: 85,
    finalScore: 85,
    confidence: 0.9,
  },
  flags: [],
  anomaly: {
    flag: "Green",
    justification: [],
  },
  transcription: {
    transcriptionText: "Test transcript",
    diarization: [],
  },
  sentimentAnalisys: {
    sentiment: [],
    summary: "Test summary",
  },
} as Call;

describe("useCallDetailState", () => {
  const mockSelectedProfile = { id: "qc", label: "Quality Control" };

  beforeEach(() => {
    vi.clearAllMocks();

    // Mock useProfileStore as a selector function (Zustand pattern)
    vi.mocked(useProfileStore).mockImplementation((selector: any) => {
      return selector({ selectedProfile: mockSelectedProfile });
    });

    vi.mocked(useCallStore).mockReturnValue({
      invalidateCache: vi.fn(),
    } as never);

    vi.mocked(calculateScores).mockReturnValue({
      aiScore: 85,
      finalScore: 85,
      confidence: 0.9,
      isOverridden: false,
      totalScore: 85,
      maxScore: 100,
    });
  });

  it("should initialize with correct default state", () => {
    const { result } = renderHook(() => useCallDetailState(mockCall));

    expect(result.current.activeTab).toBe("summary");
    expect(result.current.call).toEqual(mockCall);
    expect(result.current.isReadOnly).toBe(false);
  });

  it("should update active tab when setActiveTab is called", () => {
    const { result } = renderHook(() => useCallDetailState(mockCall));

    act(() => {
      result.current.setActiveTab("transcript");
    });

    expect(result.current.activeTab).toBe("transcript");
  });

  it("should calculate scores correctly", () => {
    const { result } = renderHook(() => useCallDetailState(mockCall));

    expect(calculateScores).toHaveBeenCalledWith(mockCall);
    expect(result.current.aiScore).toBe(85);
    expect(result.current.finalScore).toBe(85);
    expect(result.current.confidence).toBe(0.9);
  });

  it("should identify QC role correctly", () => {
    vi.mocked(useProfileStore).mockImplementation((selector: any) => {
      return selector({ selectedProfile: { id: "qc", label: "Quality Control" } });
    });

    const { result } = renderHook(() => useCallDetailState(mockCall));

    expect(result.current.isQC).toBe(true);
    expect(result.current.isReadOnly).toBe(false);
  });

  it("should identify Viewer role correctly", () => {
    vi.mocked(useProfileStore).mockImplementation((selector: any) => {
      return selector({ selectedProfile: { id: "viewer", label: "Viewer" } });
    });

    const { result } = renderHook(() => useCallDetailState(mockCall));

    expect(result.current.isViewer).toBe(true);
    expect(result.current.isReadOnly).toBe(false); // Viewer is not read-only, CSA is
  });

  it("should update call when initialCall changes", () => {
    const { result, rerender } = renderHook(
      ({ call }) => useCallDetailState(call),
      {
        initialProps: { call: mockCall },
      }
    );

    const updatedCall: Call = {
      ...mockCall,
      agentName: "Updated Agent",
    };

    rerender({ call: updatedCall });

    expect(result.current.call.agentName).toBe("Updated Agent");
  });

  it("should handle feedback saved callback", () => {
    const invalidateCache = vi.fn();
    vi.mocked(useCallStore).mockReturnValue({
      invalidateCache,
    } as never);

    const { result } = renderHook(() => useCallDetailState(mockCall));

    act(() => {
      result.current.handleFeedbackSaved(mockCall);
    });

    expect(invalidateCache).toHaveBeenCalled();
  });

  it("should handle score override saved callback", () => {
    const invalidateCache = vi.fn();
    vi.mocked(useCallStore).mockReturnValue({
      invalidateCache,
    } as never);

    const { result } = renderHook(() => useCallDetailState(mockCall));

    act(() => {
      result.current.handleScoreOverrideSaved(mockCall);
    });

    expect(invalidateCache).toHaveBeenCalled();
  });

  it("should extract review date from call", () => {
    const callWithReview: Call = {
      ...mockCall,
      baseCallDetails: [
        {
          key: "reviewDate",
          value: "2024-01-15T10:00:00Z",
        },
      ],
    };

    const { result } = renderHook(() => useCallDetailState(callWithReview));

    expect(result.current.reviewDate).toBeDefined();
  });

  it("should identify critical calls", () => {
    const criticalCall: Call = {
      ...mockCall,
      flags: [
        {
          id: "1",
          type: "high",
          severity: "high",
          message: "Critical issue",
        },
      ],
      scores: {
        aiScore: 70,
        finalScore: 70,
        confidence: 0.8,
      },
    } as Call;

    const { result } = renderHook(() => useCallDetailState(criticalCall));

    expect(result.current.isCritical).toBe(true);
  });

  it("should check if user can see critical status", () => {
    vi.mocked(useProfileStore).mockImplementation((selector: any) => {
      return selector({ selectedProfile: { id: "qc", label: "Quality Control" } });
    });

    const criticalCall: Call = {
      ...mockCall,
      flags: [
        {
          id: "1",
          type: "high",
          severity: "high",
          message: "Critical issue",
        },
      ],
    } as Call;

    const { result } = renderHook(() => useCallDetailState(criticalCall));

    expect(result.current.canSeeCritical).toBe(true);
  });

  it("should identify high severity flags", () => {
    const callWithFlags: Call = {
      ...mockCall,
      flags: [
        {
          id: "1",
          type: "high",
          severity: "high",
          message: "High severity flag",
        },
      ],
    } as Call;

    const { result } = renderHook(() => useCallDetailState(callWithFlags));

    expect(result.current.hasHighSeverityFlags).toBe(true);
  });
});

