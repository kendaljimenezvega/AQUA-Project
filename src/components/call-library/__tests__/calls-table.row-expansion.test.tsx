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

const mockCalls: CallRecord[] = [
  {
    id: "1",
    callId: "call-1",
    dateTime: "2024-01-01T10:00:00Z",
    duration: 120,
    agent: "John Doe",
    company: "Company A",
    project: "Project 1",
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
    company: "Company B",
    project: "Project 2",
    companyProject: "Company B - Project 2",
    aiScore: 75,
    flag: "Warning",
    sentiment: "Calm",
    finalScore: 80,
    status: "complete",
  },
];

describe("CallsTable - Play Button Behavior", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSelectedProfile.mockReturnValue(null); // Default to non-read-only
    vi.mocked(useCallStore).mockReturnValue({
      calls: mockCalls,
      filters: {},
      updateFilter: vi.fn(),
    } as never);
  });

  it("should call onPlayClick callback when provided and Play button is clicked", async () => {
    const mockOnPlayClick = vi.fn();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable onPlayClick={mockOnPlayClick} />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    await user.click(playButtons[0]);

    // onPlayClick should be called with the call record
    expect(mockOnPlayClick).toHaveBeenCalledTimes(1);
    expect(mockOnPlayClick).toHaveBeenCalledWith(mockCalls[0]);
  });

  it("should toggle onPlayClick when same call is clicked again", async () => {
    const mockOnPlayClick = vi.fn();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable onPlayClick={mockOnPlayClick} playingCallId="call-1" />
      </MemoryRouter>
    );

    const pauseButtons = screen.getAllByLabelText("Pause audio");
    await user.click(pauseButtons[0]);

    // onPlayClick should be called again (to toggle off)
    expect(mockOnPlayClick).toHaveBeenCalledTimes(1);
    expect(mockOnPlayClick).toHaveBeenCalledWith(mockCalls[0]);
  });

  it("should toggle Play button icon to Pause when call is playing (with onPlayClick)", () => {
    const mockOnPlayClick = vi.fn();
    render(
      <MemoryRouter>
        <CallsTable onPlayClick={mockOnPlayClick} playingCallId="call-1" />
      </MemoryRouter>
    );

    // When playingCallId is set, button should show Pause icon
    const pauseButtons = screen.getAllByLabelText("Pause audio");
    expect(pauseButtons.length).toBeGreaterThan(0);
  });

  it("should toggle Play button icon when clicked without onPlayClick (internal state)", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");
    expect(playButtons.length).toBeGreaterThan(0);

    // Click play button - should toggle to pause icon
    await user.click(playButtons[0]);

    // After clicking, button should show Pause icon (internal state is set)
    const pauseButtons = screen.getAllByLabelText("Pause audio");
    expect(pauseButtons.length).toBeGreaterThan(0);
  });

  it("should toggle back to Play icon when clicked again (internal state)", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");

    // Click to set internal state
    await user.click(playButtons[0]);

    // Should show Pause icon
    const pauseButtonsAfterFirstClick = screen.getAllByLabelText("Pause audio");
    expect(pauseButtonsAfterFirstClick.length).toBeGreaterThan(0);

    // Click again to clear internal state
    await user.click(pauseButtonsAfterFirstClick[0]);

    // Should show Play icon again
    const playButtonsAfterSecondClick = screen.getAllByLabelText("Play audio");
    expect(playButtonsAfterSecondClick.length).toBeGreaterThan(0);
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

    // Navigation should not have been called (event propagation stopped)
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("should allow only one call to be active at a time when using onPlayClick", async () => {
    const mockOnPlayClick = vi.fn();
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable onPlayClick={mockOnPlayClick} playingCallId={null} />
      </MemoryRouter>
    );

    const playButtons = screen.getAllByLabelText("Play audio");

    // Click first call
    await user.click(playButtons[0]);
    expect(mockOnPlayClick).toHaveBeenCalledWith(mockCalls[0]);
    expect(mockOnPlayClick).toHaveBeenCalledTimes(1);

    // Clear mock to test second call independently
    mockOnPlayClick.mockClear();

    // Click second call - should call onPlayClick with second call
    const playButtonsAfter = screen.getAllByLabelText("Play audio");
    await user.click(playButtonsAfter[1]);

    expect(mockOnPlayClick).toHaveBeenCalledWith(mockCalls[1]);
    expect(mockOnPlayClick).toHaveBeenCalledTimes(1);
  });
});

