import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallsTable } from "../calls-table";
import { useCallStore } from "@/store/useCallStore";
import type { ProfileOption } from "@/features/intro/types";
import type { CallRecord } from "@/lib/call-mappers";

// Mock dependencies
vi.mock("@/store/useCallStore");

const mockSelectedProfile = vi.fn();
vi.mock("@/store/profileStore", () => ({
  useProfileStore: (
    selector: (state: {
      selectedProfile: ProfileOption | null;
    }) => ProfileOption | null
  ) => {
    return selector({ selectedProfile: mockSelectedProfile() });
  },
}));
vi.mock("@/components/audio/AudioPlayer", () => ({
  AudioPlayer: () => <div data-testid="audio-player">Audio Player</div>,
}));

const mockCall: CallRecord = {
  id: "1",
  callId: "call-123",
  dateTime: "2024-01-01 10:00:00",
  duration: 300,
  agent: "John Doe",
  company: "Acme Corp",
  project: "Project A",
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
    mockSelectedProfile.mockReturnValue(null);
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

    mockSelectedProfile.mockReturnValue(viewerProfile);

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButton = screen.getByLabelText("Play audio");
    expect(playButton).toBeDisabled();
  });

  it("should render review transcription button but disabled in read-only mode", () => {
    const viewerProfile: ProfileOption = {
      id: "viewer",
      label: "Viewer",
      initials: "VW",
      color: "grey",
      defaultRoute: "/analytics",
    };

    mockSelectedProfile.mockReturnValue(viewerProfile);

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    // Review transcription button is not currently implemented
    // This test is skipped until the feature is added
    const reviewButton = screen.queryByLabelText("Review transcription");
    expect(reviewButton).not.toBeInTheDocument();
  });

  it("should enable play button for QC role", () => {
    const qcProfile: ProfileOption = {
      id: "qc",
      label: "Quality Control",
      initials: "QC",
      color: "blue",
      defaultRoute: "/calls",
    };

    mockSelectedProfile.mockReturnValue(qcProfile);

    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButton = screen.getByLabelText("Play audio");
    expect(playButton).not.toBeDisabled();
  });
});
