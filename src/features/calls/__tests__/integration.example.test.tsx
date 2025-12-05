/**
 * Example Integration Test
 *
 * This file demonstrates how to write integration tests for end-to-end user flows.
 * See docs/INTEGRATION_TESTING_GUIDE.md for complete guide and more examples.
 *
 * To run this test:
 *   npm test -- integration.example
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
// import userEvent from "@testing-library/user-event"; // Unused for now
import { renderWithProviders } from "@/test/utils/test-utils";
import { CallLibrary } from "../components/CallLibrary";
import { apiClient } from "@/api/client";
import { mockCallsListResponse } from "@/test/utils/api-mocks";
import { PROFILES } from "@/features/intro/constants/profiles";

// Mock API client
vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
  handleApiError: vi.fn((err) => err),
}));

// Mock child components to focus on integration flow
vi.mock("@/components/call-library/calls-table", () => ({
  CallsTable: () => (
    <div data-testid="calls-table">
      <table>
        <tbody>
          <tr data-testid="call-row" data-call-id="call-123">
            <td>call-123</td>
            <td>2024-01-01 10:00:00</td>
            <td>John Doe</td>
            <td>Acme Corp - Project A</td>
            <td>85</td>
          </tr>
        </tbody>
      </table>
    </div>
  ),
}));

vi.mock("@/components/call-library/filters-bar", () => ({
  FiltersBar: () => <div data-testid="filters-bar">Filters</div>,
}));

vi.mock("@/components/call-library/stats-cards", () => ({
  StatsCards: () => <div data-testid="stats-cards">Stats</div>,
}));

vi.mock("@/components/call-library/pagination", () => ({
  Pagination: () => <div data-testid="pagination">Pagination</div>,
}));

vi.mock("@/components/upload/UploadModal", () => ({
  UploadModal: () => null,
}));

describe("Integration Example: Call Library Flow", () => {
  const qcProfile = PROFILES.find((p) => p.id === "qc")!;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should load and display calls list for QC role", async () => {
    // Step 1: Mock API response
    const mockCalls = [
      {
        id: "1",
        callId: "call-123",
        transactionId: "txn-123",
        dateTime: "2024-01-01T10:00:00Z",
        duration: 300,
        agent: { id: "1", name: "John Doe" },
        company: { id: "1", name: "Acme Corp" },
        project: { id: "1", name: "Project A" },
        aiScore: 85,
        finalScore: null,
        flags: [],
        status: "done" as const,
      },
    ];

    mockCallsListResponse(mockCalls);

    // Step 2: Render component with QC profile
    renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    // Step 3: Wait for API call and verify calls table renders
    await waitFor(() => {
      expect(apiClient.get).toHaveBeenCalled();
      expect(screen.getByTestId("calls-table")).toBeInTheDocument();
    });

    // Step 4: Verify call data is displayed
    expect(screen.getByText("call-123")).toBeInTheDocument();
  });

  it("should show upload button for QC role", async () => {
    mockCallsListResponse([]);

    renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    await waitFor(() => {
      const uploadButton = screen.queryByRole("button", { name: /upload/i });
      // Upload button should be present for QC role
      expect(uploadButton).toBeInTheDocument();
    });
  });

  it("should display empty state when no calls match filters", async () => {
    mockCallsListResponse([], { count: 0 });

    renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    await waitFor(() => {
      expect(screen.getByText(/no calls found/i)).toBeInTheDocument();
    });
  });
});
