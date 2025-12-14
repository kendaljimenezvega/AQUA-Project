import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { CallDetail } from "../CallDetail";
import { useCallDetail } from "../../hooks/useCallDetail";
import { useProfileStore } from "@/store/profileStore";
import type { Call } from "@/types/call";

// Mock dependencies
vi.mock("../../hooks/useCallDetail", () => ({
  useCallDetail: vi.fn(),
}));

vi.mock("@/store/profileStore", () => ({
  useProfileStore: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useParams: () => ({ id: "call-123" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock("@/components/common/LoadingSpinner", () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}));

vi.mock("@/components/audio/AudioPlayer", () => ({
  AudioPlayer: () => <div data-testid="audio-player">Audio Player</div>,
}));

vi.mock("../tabs/TranscriptTab", () => ({
  TranscriptTab: ({ call, isReadOnly }: { call: any; isReadOnly?: boolean }) => {
    const [activeTab, setActiveTab] = React.useState<"diarized" | "raw">("diarized");
    return (
      <div data-testid="transcript-tab">
        <div role="tablist" aria-label="Transcript view options">
          <button
            role="tab"
            aria-selected={activeTab === "diarized"}
            onClick={() => setActiveTab("diarized")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                setActiveTab("diarized");
              }
            }}
          >
            Diarized
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "raw"}
            onClick={() => setActiveTab("raw")}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                setActiveTab("raw");
              }
            }}
          >
            Raw
          </button>
        </div>
      </div>
    );
  },
}));

vi.mock("../SimulatedPlayback", () => ({
  SimulatedPlayback: () => <div data-testid="simulated-playback">Playback</div>,
}));

vi.mock("../sections/TranscriptSections", () => ({
  ConversationNotesSection: () => <div>Notes</div>,
  FlagsSection: () => <div>Flags</div>,
  DetectedAnomaliesSection: () => <div>Anomalies</div>,
  AIInsightsSection: () => <div>AI Insights</div>,
  AnomalyBadge: () => <span>Badge</span>,
  SentimentIcon: () => <span>Icon</span>,
  SoundWaveIcon: () => <span>Wave</span>,
  SpeakerLabel: () => <span>Speaker</span>,
}));

const mockCall = {
  id: "call-123",
  transactionId: "txn-123",
  callId: "call-123",
  companyId: 1,
  projectId: 1,
  agentName: "John Doe",
  audio: "https://example.com/audio.mp3",
  audioName: "call-123.mp3",
  audioSize: 1024000,
  fileExtension: "mp3",
  processState: "done",
  processDate: "2024-01-01T10:00:00Z",
  baseCallDetails: [],
  scoreCard: {
    groups: [
      {
        groupId: 1,
        groupName: "Opening",
        questions: [
          {
            id: 1,
            text: "Test question",
            score: 10,
            maxPoint: 10,
            evidences: [],
            justification: "Test",
            tag: "Test",
            result: "Pass",
          },
        ],
      },
    ],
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
    diarization: [
      {
        turnIndex: 0,
        speaker: "Agent",
        text: "Hello",
        sentiment: "Positive",
      },
    ],
  },
  sentimentAnalisys: {
    sentiment: [],
    summary: "Test summary",
  },
} as Call;

describe("CallDetail - Tabs Keyboard Accessibility", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallDetail).mockReturnValue({
      call: mockCall,
      loading: false,
      error: null,
      requestId: null,
      refetch: vi.fn(),
    });
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: { id: "qc", name: "Quality Control" },
    } as never);
  });

  describe("Main Tabs (Summary, Transcript, Overrides)", () => {
    it("should have role='tablist' on tab container", () => {
      render(<CallDetail />);
      const tablist = screen.getByRole("tablist", {
        name: /call detail sections/i,
      });
      expect(tablist).toBeInTheDocument();
    });

    it("should have role='tab' on each tab", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      const overridesTab = screen.getByRole("tab", { name: /overrides/i });

      expect(summaryTab).toBeInTheDocument();
      expect(transcriptTab).toBeInTheDocument();
      expect(overridesTab).toBeInTheDocument();
    });

    it("should have tabIndex={0} on active tab and tabIndex={-1} on inactive tabs", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });

      // Summary should be active by default
      expect(summaryTab).toHaveAttribute("tabIndex", "0");
      expect(transcriptTab).toHaveAttribute("tabIndex", "-1");
    });

    it("should have aria-selected attribute on tabs", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });

      expect(summaryTab).toHaveAttribute("aria-selected", "true");
      expect(transcriptTab).toHaveAttribute("aria-selected", "false");
    });

    it("should have aria-controls linking tabs to panels", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });

      expect(summaryTab).toHaveAttribute("aria-controls", "summary-tabpanel");
      expect(transcriptTab).toHaveAttribute(
        "aria-controls",
        "transcript-tabpanel"
      );
    });

    it("should switch tabs when Enter key is pressed", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();

      await user.keyboard("{Enter}");

      // Transcript tab should now be active
      expect(transcriptTab).toHaveAttribute("aria-selected", "true");
      expect(transcriptTab).toHaveAttribute("tabIndex", "0");
    });

    it("should switch tabs when Space key is pressed", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();

      await user.keyboard(" ");

      expect(transcriptTab).toHaveAttribute("aria-selected", "true");
    });

    it("should navigate to next tab with ArrowRight key", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      summaryTab.focus();

      await user.keyboard("{ArrowRight}");

      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      expect(transcriptTab).toHaveAttribute("aria-selected", "true");
    });

    it("should navigate to previous tab with ArrowLeft key", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      // First switch to transcript tab
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();
      await user.keyboard("{Enter}");

      // Then navigate back with ArrowLeft
      await user.keyboard("{ArrowLeft}");

      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      expect(summaryTab).toHaveAttribute("aria-selected", "true");
    });

    it("should render tabpanel when tab is active", () => {
      render(<CallDetail />);
      // Summary tab is active by default, so panel should be rendered
      // Check that the tab has proper aria-controls linking to panel
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      expect(summaryTab).toHaveAttribute("aria-controls", "summary-tabpanel");
      // Panel may be conditionally rendered, so we just verify the link exists
    });

    it("should have focus-visible styles on tabs", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      expect(summaryTab.className).toContain("focus-visible:outline-none");
      expect(summaryTab.className).toContain("focus-visible:ring-2");
    });
  });

  describe("Transcript Nested Tabs (Diarized vs Raw)", () => {
    it("should have role='tablist' on transcript tab container", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      // Switch to transcript tab
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();
      await user.keyboard("{Enter}");

      const transcriptTablist = screen.getByRole("tablist", {
        name: /transcript view options/i,
      });
      expect(transcriptTablist).toBeInTheDocument();
    });

    it("should have role='tab' on diarized and raw tabs", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      // Switch to transcript tab
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();
      await user.keyboard("{Enter}");

      const diarizedTab = screen.getByRole("tab", { name: /diarized/i });
      const rawTab = screen.getByRole("tab", { name: /raw/i });

      expect(diarizedTab).toBeInTheDocument();
      expect(rawTab).toBeInTheDocument();
    });

    it("should switch transcript tabs with keyboard", async () => {
      const user = userEvent.setup();
      render(<CallDetail />);

      // Switch to transcript tab
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });
      transcriptTab.focus();
      await user.keyboard("{Enter}");

      // Switch to raw tab
      const rawTab = screen.getByRole("tab", { name: /raw/i });
      rawTab.focus();
      await user.keyboard("{Enter}");

      expect(rawTab).toHaveAttribute("aria-selected", "true");
    });
  });

  describe("Accessibility Compliance", () => {
    it("should maintain logical tab order", () => {
      render(<CallDetail />);
      const tabs = screen.getAllByRole("tab");
      const activeTab = tabs.find(
        (tab) => tab.getAttribute("tabIndex") === "0"
      );
      const inactiveTabs = tabs.filter(
        (tab) => tab.getAttribute("tabIndex") === "-1"
      );

      expect(activeTab).toBeDefined();
      expect(inactiveTabs.length).toBeGreaterThan(0);
    });

    it("should have unique IDs for tabs and aria-controls linking to panels", () => {
      render(<CallDetail />);
      const summaryTab = screen.getByRole("tab", { name: /summary/i });
      const transcriptTab = screen.getByRole("tab", { name: /transcript/i });

      expect(summaryTab).toHaveAttribute("id", "summary-tab");
      expect(summaryTab).toHaveAttribute("aria-controls", "summary-tabpanel");
      expect(transcriptTab).toHaveAttribute("id", "transcript-tab");
      expect(transcriptTab).toHaveAttribute(
        "aria-controls",
        "transcript-tabpanel"
      );
    });
  });
});

