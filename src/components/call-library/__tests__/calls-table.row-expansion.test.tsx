import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { CallsTable } from "../calls-table";
import { useCallStore } from "@/store/useCallStore";
import type { CallRecord } from "@/lib/call-mappers";

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("@/store/useCallStore");

const mockSelectedProfile = vi.fn();
vi.mock("@/store/profileStore", () => ({
  useProfileStore: (selector: (state: { selectedProfile: unknown }) => unknown) => {
    return selector({ selectedProfile: mockSelectedProfile() });
  },
}));

vi.mock("@/components/audio/AudioPlayer", () => ({
  AudioPlayer: ({ callId, onPlay, onPause }: { callId: string; onPlay?: () => void; onPause?: () => void }) => (
    <div data-testid={`audio-player-${callId}`}>
      <button onClick={onPlay} data-testid={`play-${callId}`}>
        Play
      </button>
      <button onClick={onPause} data-testid={`pause-${callId}`}>
        Pause
      </button>
      <div data-testid={`scrub-bar-${callId}`}>Scrub Bar</div>
    </div>
  ),
}));

const mockCalls: CallRecord[] = [
  {
    id: "1",
    callId: "call-1",
    dateTime: "2024-01-01T10:00:00Z",
    duration: 120,
    agent: "John Doe",
    companyProject: "Company A - Project 1",
    aiScore: 85,
    flag: "Good",
    sentiment: "Happy",
    finalScore: null,
    status: "complete",
  },
  {
    id: "2",
    callId: "call-2",
    dateTime: "2024-01-02T10:00:00Z",
    duration: 180,
    agent: "Jane Smith",
    companyProject: "Company B - Project 2",
    aiScore: 75,
    flag: "Warning",
    sentiment: "Calm",
    finalScore: 80,
    status: "complete",
  },
];

describe("CallsTable - Row Expansion with Audio Player", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelectedProfile.mockReturnValue(null); // Default to non-read-only
    vi.mocked(useCallStore).mockReturnValue({
      calls: mockCalls,
      filters: {},
      updateFilter: vi.fn(),
    } as never);
  });

  it("should expand row when Play button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    await user.click(playButtons[0]); // Click first play button

    // Audio player should be visible
    expect(screen.getByTestId("audio-player-call-1")).toBeInTheDocument();
    expect(screen.getByTestId("scrub-bar-call-1")).toBeInTheDocument();
  });

  it("should collapse row when Play button is clicked again", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");

    // Expand
    await user.click(playButtons[0]);
    expect(screen.getByTestId("audio-player-call-1")).toBeInTheDocument();

    // Collapse (click same button again)
    await user.click(playButtons[0]);
    expect(screen.queryByTestId("audio-player-call-1")).not.toBeInTheDocument();
  });

  it("should only allow one row to be expanded at a time (accordion behavior)", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");

    // Expand first row
    await user.click(playButtons[0]);
    expect(screen.getByTestId("audio-player-call-1")).toBeInTheDocument();
    expect(screen.queryByTestId("audio-player-call-2")).not.toBeInTheDocument();

    // Expand second row (should collapse first)
    await user.click(playButtons[1]);
    expect(screen.queryByTestId("audio-player-call-1")).not.toBeInTheDocument();
    expect(screen.getByTestId("audio-player-call-2")).toBeInTheDocument();
  });

  it("should toggle Play button icon to Pause when audio is playing", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    await user.click(playButtons[0]);

    // Click play in audio player
    const audioPlayButton = screen.getByTestId("play-call-1");
    await user.click(audioPlayButton);

    // Play button should show Pause icon (first button should now be pause)
    const pauseButtons = screen.getAllByLabelText("Pause audio");
    expect(pauseButtons.length).toBeGreaterThan(0);
  });

  it("should toggle back to Play icon when audio is paused", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    await user.click(playButtons[0]);

    // Play then pause
    const audioPlayButton = screen.getByTestId("play-call-1");
    await user.click(audioPlayButton);

    const audioPauseButton = screen.getByTestId("pause-call-1");
    await user.click(audioPauseButton);

    // Should show Play icon again (should have 2 play buttons now)
    const playButtonsAfter = screen.getAllByLabelText("Play audio");
    expect(playButtonsAfter.length).toBeGreaterThanOrEqual(2);
  });

  it("should stop event propagation when Play button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    await user.click(playButtons[0]);

    // Verify row expansion happened (button click didn't trigger row navigation)
    expect(screen.getByTestId("audio-player-call-1")).toBeInTheDocument();
    // Navigation should not have been called
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

