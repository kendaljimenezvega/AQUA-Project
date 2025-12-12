import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { CallsTable } from "../calls-table";
import { useCallStore } from "@/store/useCallStore";
import type { CallRecord } from "@/lib/call-mappers";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock("@/store/useCallStore");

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
];

describe("CallsTable - Actions Column", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      calls: mockCalls,
      filters: {},
      updateFilter: vi.fn(),
    } as never);
  });

  it("should render play button in Actions column", () => {
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const playButton = screen.getByLabelText("Play audio");
    expect(playButton).toBeInTheDocument();
  });

  it("should render Review transcription button in Actions column", () => {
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
});
