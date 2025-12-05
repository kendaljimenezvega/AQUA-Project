import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Calendar } from "../calendar";

const FIXED_NOW = new Date("2025-01-15T12:00:00Z");

describe("Calendar component - upload flow regression coverage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(FIXED_NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls onChange and onClose when selecting a date in the current month", async () => {
    const onChange = vi.fn();
    const onClose = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<Calendar value="2025-01-10" onChange={onChange} onClose={onClose} />);

    const twentieth = screen.getByRole("button", { name: "January 20, 2025" });
    await user.click(twentieth);

    expect(onChange).toHaveBeenCalledWith("2025-01-20");
    expect(onClose).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(75);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("lets users navigate to the next month and select a date there", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<Calendar value="2025-01-10" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: /View next month/i }));
    const febFourteenth = screen.getByRole("button", { name: "February 14, 2025" });
    await user.click(febFourteenth);

    expect(onChange).toHaveBeenCalledWith("2025-02-14");
  });

  it("selects dates that belong to the previous month from the leading grid cells", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(<Calendar value="2025-01-10" onChange={onChange} />);

    const decThirtyOne = screen.getByRole("button", { name: "December 31, 2024" });
    await user.click(decThirtyOne);

    expect(onChange).toHaveBeenCalledWith("2024-12-31");
  });
});

