import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallsTable } from "../calls-table";
import { useCallStore } from "@/store/useCallStore";
import { useProfileStore } from "@/store/profileStore";
import type { ProfileOption } from "@/features/intro/types";
import type { CallRecord } from "@/lib/call-mappers";

// Mock dependencies
vi.mock("@/store/useCallStore");
vi.mock("@/store/profileStore");
vi.mock("@/components/audio/AudioPlayer", () => ({
  AudioPlayer: () => <div data-testid="audio-player">Audio Player</div>,
}));

const mockCall: CallRecord = {
  id: "1",
  callId: "call-123",
  dateTime: "2024-01-01 10:00:00",
  duration: 300,
  agent: "John Doe",
  companyProject: "Acme Corp - Project A",
  aiScore: 85,
  finalScore: null,
  flag: "Good",
  sentiment: "Happy",
  status: "complete",
  isOverridden: false,
  hasAlert: false,
  hasCopy: false,
  hasAI: false,
  overrideInfo: undefined,
};

describe("CallsTable - Read-Only Mode (FR3)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useCallStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      calls: [mockCall],
      filters: {},
      updateFilter: vi.fn(),
    });
  });

  it("should disable play button in read-only mode (Viewer)", () => {
    const viewerProfile: ProfileOption = {
      id: "viewer",
      label: "Viewer",
      initials: "VW",
      color: "grey",
      defaultRoute: "/analytics",
    };

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: viewerProfile,
    });

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButton = screen.getByLabelText("Play audio");
    expect(playButton).toBeDisabled();
  });

  it("should disable review transcription button in read-only mode (Viewer)", () => {
    const viewerProfile: ProfileOption = {
      id: "viewer",
      label: "Viewer",
      initials: "VW",
      color: "grey",
      defaultRoute: "/analytics",
    };

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: viewerProfile,
    });

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const reviewButton = screen.getByLabelText("Review transcription");
    expect(reviewButton).toBeDisabled();
  });

  it("should enable play button for QC role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    (useProfileStore as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
      selectedProfile: qcProfile,
    });

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButton = screen.getByLabelText("Play audio");
    expect(playButton).not.toBeDisabled();
  });
});

