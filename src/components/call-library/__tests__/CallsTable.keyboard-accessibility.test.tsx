import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CallsTable } from "../calls-table";
import { useCallStore } from "@/store/useCallStore";
import { useNavigate } from "react-router-dom";

// Mock dependencies
vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(),
}));

vi.mock("react-router-dom", () => ({
  useNavigate: vi.fn(),
}));

vi.mock("@/components/ui/tooltip", () => ({
  TooltipProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  Tooltip: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  TooltipTrigger: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  TooltipContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

vi.mock("@/components/common/SentimentIcon", () => ({
  SentimentIcon: ({ type }: { type: string }) => (
    <div data-testid={`sentiment-${type}`}>{type}</div>
  ),
  sentimentConfig: {
    Happy: { bg: "bg-green-500" },
    Sad: { bg: "bg-red-500" },
    Calm: { bg: "bg-blue-500" },
    Grateful: { bg: "bg-yellow-500" },
    Upset: { bg: "bg-orange-500" },
  },
}));

describe("CallsTable - Keyboard Accessibility", () => {
  const mockNavigate = vi.fn();
  const mockUpdateFilter = vi.fn();

  const mockCalls = [
    {
      id: "1",
      callId: "call-001",
      dateTime: "2024-01-01 10:00:00",
      duration: 120,
      agent: "John Doe",
      companyProject: "Acme Corp - Project A",
      aiScore: 85,
      flag: "Good" as const,
      sentiment: "Happy" as const,
      finalScore: 85,
      isOverridden: false,
    },
    {
      id: "2",
      callId: "call-002",
      dateTime: "2024-01-02 11:00:00",
      duration: 180,
      agent: "Jane Smith",
      companyProject: "Softline - Project B",
      aiScore: 75,
      flag: "Warning" as const,
      sentiment: "Calm" as const,
      finalScore: null,
      isOverridden: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);
    vi.mocked(useCallStore).mockReturnValue({
      calls: mockCalls,
      filters: {
        page: 1,
        page_size: 20,
        sortBy: undefined,
        sortOrder: undefined,
      },
      updateFilter: mockUpdateFilter,
    } as never);
  });

  describe("Table Row Keyboard Navigation", () => {
    it("should have role='button' on table rows", () => {
      render(<CallsTable />);
      const rows = screen.getAllByRole("button", { name: /view details for call/i });
      expect(rows.length).toBeGreaterThan(0);
    });

    it("should have tabIndex={0} on table rows", () => {
      render(<CallsTable />);
      const rows = screen.getAllByRole("button", { name: /view details for call/i });
      rows.forEach((row) => {
        expect(row).toHaveAttribute("tabIndex", "0");
      });
    });

    it("should have aria-label on table rows", () => {
      render(<CallsTable />);
      const row1 = screen.getByRole("button", {
        name: /view details for call call-001/i,
      });
      const row2 = screen.getByRole("button", {
        name: /view details for call call-002/i,
      });
      expect(row1).toBeInTheDocument();
      expect(row2).toBeInTheDocument();
    });

    it("should navigate to call details when Enter key is pressed", async () => {
      const user = userEvent.setup();
      render(<CallsTable />);

      const row = screen.getByRole("button", {
        name: /view details for call call-001/i,
      });
      row.focus();

      await user.keyboard("{Enter}");

      expect(mockNavigate).toHaveBeenCalledWith("/calls/call-001");
    });

    it("should navigate to call details when Space key is pressed", async () => {
      const user = userEvent.setup();
      render(<CallsTable />);

      const row = screen.getByRole("button", {
        name: /view details for call call-002/i,
      });
      row.focus();

      await user.keyboard(" ");

      expect(mockNavigate).toHaveBeenCalledWith("/calls/call-002");
    });

    it("should prevent default behavior when Enter is pressed", async () => {
      userEvent.setup();
      render(<CallsTable />);

      const row = screen.getByRole("button", {
        name: /view details for call call-001/i,
      });
      row.focus();

      const event = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      });
      const preventDefaultSpy = vi.spyOn(event, "preventDefault");

      row.dispatchEvent(event);

      // The onKeyDown handler should prevent default
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it("should not navigate when other keys are pressed", async () => {
      const user = userEvent.setup();
      render(<CallsTable />);

      const row = screen.getByRole("button", {
        name: /view details for call call-001/i,
      });
      row.focus();

      await user.keyboard("a");
      await user.keyboard("Tab");

      // Should not have navigated
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it("should have focus-visible styles on rows", () => {
      render(<CallsTable />);
      const row = screen.getByRole("button", {
        name: /view details for call call-001/i,
      });

      // Check that the row has focus-visible classes
      expect(row.className).toContain("focus-visible:outline-none");
      expect(row.className).toContain("focus-visible:ring-2");
    });
  });

  describe("Sortable Column Headers Keyboard Navigation", () => {
    it("should have role='button' on sortable headers", () => {
      render(<CallsTable />);
      const dateHeader = screen.getByRole("button", { name: /sort by date and time/i });
      const agentHeader = screen.getByRole("button", { name: /sort by agent/i });
      const scoreHeader = screen.getByRole("button", { name: /sort by AI score/i });

      expect(dateHeader).toBeInTheDocument();
      expect(agentHeader).toBeInTheDocument();
      expect(scoreHeader).toBeInTheDocument();
    });

    it("should have tabIndex={0} on sortable headers", () => {
      render(<CallsTable />);
      const headers = screen.getAllByRole("button", { name: /sort by/i });
      headers.forEach((header) => {
        expect(header).toHaveAttribute("tabIndex", "0");
      });
    });

    it("should have aria-sort attribute on sortable headers", () => {
      vi.mocked(useCallStore).mockReturnValue({
        calls: mockCalls,
        filters: {
          page: 1,
          page_size: 20,
          sortBy: "dateTime",
          sortOrder: "asc",
        },
        updateFilter: mockUpdateFilter,
      } as never);

      render(<CallsTable />);
      const dateHeader = screen.getByRole("button", {
        name: /sort by date and time/i,
      });
      expect(dateHeader).toHaveAttribute("aria-sort", "ascending");
    });

    it("should update sort when Enter key is pressed on header", async () => {
      const user = userEvent.setup();
      render(<CallsTable />);

      const dateHeader = screen.getByRole("button", {
        name: /sort by date and time/i,
      });
      dateHeader.focus();

      await user.keyboard("{Enter}");

      expect(mockUpdateFilter).toHaveBeenCalledWith("sortBy", "dateTime");
      expect(mockUpdateFilter).toHaveBeenCalledWith("sortOrder", "asc");
    });

    it("should update sort when Space key is pressed on header", async () => {
      const user = userEvent.setup();
      render(<CallsTable />);

      const agentHeader = screen.getByRole("button", { name: /sort by agent/i });
      agentHeader.focus();

      await user.keyboard(" ");

      expect(mockUpdateFilter).toHaveBeenCalledWith("sortBy", "agent");
      expect(mockUpdateFilter).toHaveBeenCalledWith("sortOrder", "asc");
    });

    it("should toggle sort order when Enter is pressed on already sorted column", async () => {
      const user = userEvent.setup();
      vi.mocked(useCallStore).mockReturnValue({
        calls: mockCalls,
        filters: {
          page: 1,
          page_size: 20,
          sortBy: "dateTime",
          sortOrder: "asc",
        },
        updateFilter: mockUpdateFilter,
      } as never);

      render(<CallsTable />);

      const dateHeader = screen.getByRole("button", {
        name: /sort by date and time/i,
      });
      dateHeader.focus();

      await user.keyboard("{Enter}");

      expect(mockUpdateFilter).toHaveBeenCalledWith("sortOrder", "desc");
    });

    it("should have focus-visible styles on sortable headers", () => {
      render(<CallsTable />);
      const header = screen.getByRole("button", {
        name: /sort by date and time/i,
      });

      expect(header.className).toContain("focus-visible:outline-none");
      expect(header.className).toContain("focus-visible:ring-2");
    });

    it("should have aria-label on all sortable headers", () => {
      render(<CallsTable />);

      expect(
        screen.getByRole("button", { name: /sort by date and time/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by agent/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by company/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by project/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by AI score/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by flag/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /sort by final score/i })
      ).toBeInTheDocument();
    });
  });

  describe("Accessibility Compliance", () => {
    it("should have data-call-row attribute on rows", () => {
      render(<CallsTable />);
      const rows = screen.getAllByRole("button", { name: /view details for call/i });
      rows.forEach((row) => {
        expect(row).toHaveAttribute("data-call-row");
      });
    });

    it("should maintain logical tab order", () => {
      render(<CallsTable />);
      const sortableHeaders = screen.getAllByRole("button", { name: /sort by/i });
      const tableRows = screen.getAllByRole("button", {
        name: /view details for call/i,
      });

      // All interactive elements should be focusable
      expect(sortableHeaders.length).toBeGreaterThan(0);
      expect(tableRows.length).toBeGreaterThan(0);

      // All should have tabIndex 0 (in tab order)
      [...sortableHeaders, ...tableRows].forEach((element) => {
        expect(element).toHaveAttribute("tabIndex", "0");
      });
    });
  });
});

