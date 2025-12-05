import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { CallDetail } from "../CallDetail";
import { useCallDetail } from "../../hooks/useCallDetail";
import { useCallStore } from "@/store/useCallStore";

vi.mock("react-router-dom", () => ({
  useParams: () => ({ id: "test-call-id" }),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock("../../hooks/useCallDetail");
vi.mock("@/store/useCallStore", () => ({
  useCallStore: vi.fn(),
}));
vi.mock("@/components/common/LoadingSpinner", () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}));

const mockUseCallDetail = vi.mocked(useCallDetail);
const mockUseCallStore = vi.mocked(useCallStore);

describe("CallDetail ARIA Live Regions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseCallStore.mockReturnValue({
      invalidateCache: vi.fn(),
    } as ReturnType<typeof useCallStore>);
  });

  it("should have aria-live='polite' and aria-busy='true' when loading", () => {
    mockUseCallDetail.mockReturnValue({
      call: null,
      loading: true,
      error: null,
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const loadingContainer = screen.getByLabelText("Loading call details");
    expect(loadingContainer).toBeInTheDocument();
    expect(loadingContainer).toHaveAttribute("aria-live", "polite");
    expect(loadingContainer).toHaveAttribute("aria-busy", "true");
  });

  it("should have role='alert' and aria-live='assertive' for error messages", () => {
    mockUseCallDetail.mockReturnValue({
      call: null,
      loading: false,
      error: "Call not found",
      requestId: null,
      refetch: vi.fn(),
    });

    render(<CallDetail />);

    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Call not found");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveAttribute("aria-atomic", "true");
  });
});

