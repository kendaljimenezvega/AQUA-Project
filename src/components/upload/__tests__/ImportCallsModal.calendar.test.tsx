import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ImportCallsModal } from "../ImportCallsModal";

const sampleFiles = [
  {
    id: "file-1",
    callDate: "2025-01-10",
    duration: "00:04:31",
    agent: "Alex Morgan",
    project: "Retention",
    status: "Ready" as const,
  },
  {
    id: "file-2",
    callDate: "2025-01-09",
    duration: "00:05:02",
    agent: "Jamie Lee",
    project: "Sales",
    status: "Queued" as const,
  },
];

const FIXED_NOW = new Date("2025-01-15T12:00:00Z");

describe("ImportCallsModal - calendar integration", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(FIXED_NOW);
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("updates the From date using the custom calendar without closing other UI elements", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <ImportCallsModal open onOpenChange={onOpenChange} files={sampleFiles} />
    );

    const fromTrigger = screen.getByRole("button", { name: /Select from date/i });
    await user.click(fromTrigger);

    const januaryFifth = await screen.findByRole("button", { name: "January 5, 2025" });
    await user.click(januaryFifth);
    await vi.advanceTimersByTimeAsync(75);

    expect(fromTrigger).toHaveTextContent("01/05/2025");
  });

  it("calls both callbacks when the user completes the import flow", async () => {
    const onOpenChange = vi.fn();
    const onImportComplete = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <ImportCallsModal
        open
        onOpenChange={onOpenChange}
        onImportComplete={onImportComplete}
        files={sampleFiles}
      />
    );

    await user.click(screen.getByRole("button", { name: "Import Calls" }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(onImportComplete).toHaveBeenCalledTimes(1);
  });

  it("preserves Ready and Queued statuses in the table to protect upload UX", () => {
    const onOpenChange = vi.fn();

    render(
      <ImportCallsModal open onOpenChange={onOpenChange} files={sampleFiles} />
    );

    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByText("Queued")).toBeInTheDocument();
  });
});

