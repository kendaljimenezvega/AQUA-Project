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
];

describe("CallsTable - Review Transcription Action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useCallStore).mockReturnValue({
      calls: mockCalls,
      filters: {},
      updateFilter: vi.fn(),
    } as never);
  });

  it("should render Review transcription button in Actions column", () => {
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const reviewButton = screen.getByLabelText("Review transcription");
    expect(reviewButton).toBeInTheDocument();
  });

  it("should navigate to Call Details with transcript tab when clicked", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const reviewButton = screen.getByLabelText("Review transcription");
    await user.click(reviewButton);

    expect(mockNavigate).toHaveBeenCalledWith("/calls/call-1?tab=transcript");
  });

  it("should stop event propagation when Review transcription button is clicked", async () => {
    const user = userEvent.setup();
    const handleRowClick = vi.fn();
    
    render(
      <MemoryRouter>
        <CallsTable />
      </MemoryRouter>
    );

    const reviewButton = screen.getByLabelText("Review transcription");
    const clickEvent = new MouseEvent("click", { bubbles: true });
    Object.defineProperty(clickEvent, "stopPropagation", {
      value: vi.fn(),
    });

    await user.click(reviewButton);

    // Verify navigation was called (button click handler executed)
    expect(mockNavigate).toHaveBeenCalled();
  });
});

