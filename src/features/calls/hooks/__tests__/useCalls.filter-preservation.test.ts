import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useCalls } from "../useCalls";
import { useCallStore } from "@/store/useCallStore";
import { handleApiError, apiClient } from "@/api/client";
import { useProfileStore } from "@/store/profileStore";

// Mock the API client
vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
  },
  handleApiError: vi.fn(),
}));

// Mock profile store
vi.mock("@/store/profileStore", () => ({
  useProfileStore: vi.fn(),
}));

// Mock call mappers
vi.mock("@/lib/call-mappers", () => ({
  mapCallListItemToCallRecord: (item: unknown) => item,
}));

// Mock api helpers
vi.mock("@/lib/api-helpers", () => ({
  buildQueryString: (params: Record<string, unknown>) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== "") {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
  },
}));

describe("useCalls - Filter Preservation", () => {
  const mockCallsResponse = {
    data: {
      data: [],
      meta: {
        count: 0,
        page: 1,
        pageSize: 20,
        totalPages: 0,
      },
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset store to initial state
    useCallStore.setState({
      calls: [],
      filters: { page: 1, page_size: 20 },
      error: null,
      loading: false,
    });
    vi.mocked(useProfileStore).mockReturnValue({
      selectedProfile: { id: "qc", name: "QC" },
    } as never);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should preserve filters when API call succeeds", async () => {
    const testFilters = {
      page: 2,
      page_size: 50,
      companyId: 1,
      projectId: 2,
      agentId: "3",
      date_from: "2024-01-01",
      date_to: "2024-12-31",
      flagged: ["high"] as ("high" | "medium" | "low")[],
      sortBy: "score" as const,
      sortOrder: "desc" as const,
    };

    // Set filters in store
    useCallStore.setState({ filters: testFilters });

    vi.mocked(apiClient.get).mockResolvedValue({
      data: mockCallsResponse,
    } as never);

    const { result } = renderHook(() => useCalls());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify filters are still in store
    const storeState = useCallStore.getState();
    expect(storeState.filters).toEqual(testFilters);
  });

  it("should preserve filters when API call fails", async () => {
    const testFilters = {
      page: 1,
      page_size: 20,
      companyId: 1,
      projectId: 2,
      date_from: "2024-01-01",
      date_to: "2024-12-31",
    };

    // Set filters in store
    useCallStore.setState({ filters: testFilters });

    const mockError = new Error("Network error");
    vi.mocked(apiClient.get).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: "Unable to connect to server",
    });

    const { result } = renderHook(() => useCalls());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify error is set
    expect(result.current.error).toBe("Unable to connect to server");

    // Verify filters are STILL in store (not reset)
    const storeState = useCallStore.getState();
    expect(storeState.filters).toEqual(testFilters);
    expect(storeState.filters.companyId).toBe(1);
    expect(storeState.filters.projectId).toBe(2);
    expect(storeState.filters.date_from).toBe("2024-01-01");
  });

  it("should use preserved filters when retrying after error", async () => {
    const testFilters = {
      page: 1,
      page_size: 20,
      companyId: 1,
      agentId: "3",
    };

    // Set filters in store
    useCallStore.setState({ filters: testFilters });

    // First call fails
    const mockError = new Error("Network error");
    vi.mocked(apiClient.get).mockRejectedValueOnce(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: "Network error",
    });

    const { result } = renderHook(() => useCalls());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBeTruthy(); // Error message may vary, just check it exists

    // Verify filters are preserved
    let storeState = useCallStore.getState();
    expect(storeState.filters).toEqual(testFilters);

    // Now retry - should use same filters
    vi.mocked(apiClient.get).mockResolvedValueOnce({
      data: mockCallsResponse,
    } as never);

    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify API was called with preserved filters
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("companyId=1")
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("agentId=3")
    );

    // Verify filters are still in store
    storeState = useCallStore.getState();
    expect(storeState.filters).toEqual(testFilters);
  });

  it("should preserve filters when multiple errors occur", async () => {
    const testFilters = {
      page: 2,
      page_size: 50,
      companyId: 1,
      projectId: 2,
      sortBy: "score" as const,
      sortOrder: "asc" as const,
    };

    useCallStore.setState({ filters: testFilters });

    const mockError = new Error("Server error");
    vi.mocked(apiClient.get).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: "Server error",
    });

    const { result } = renderHook(() => useCalls());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // First error
    expect(result.current.error).toBe("Server error");

    // Retry - still fails
    await result.current.refetch();

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Filters should still be preserved after multiple errors
    const storeState = useCallStore.getState();
    expect(storeState.filters).toEqual(testFilters);
    expect(storeState.filters.page).toBe(2);
    expect(storeState.filters.companyId).toBe(1);
    expect(storeState.filters.sortBy).toBe("score");
  });

  it("should not reset filters when error occurs", async () => {
    // Set complex filters
    const complexFilters = {
      page: 3,
      page_size: 100,
      companyId: 5,
      projectId: 10,
      agentId: "15",
      date_from: "2024-06-01",
      date_to: "2024-06-30",
      flagged: ["medium"] as ("high" | "medium" | "low")[],
      sortBy: "dateTime" as const,
      sortOrder: "desc" as const,
    };

    useCallStore.setState({ filters: complexFilters });

    const mockError = new Error("Timeout");
    vi.mocked(apiClient.get).mockRejectedValue(mockError);
    vi.mocked(handleApiError).mockReturnValue({
      message: "Request timed out",
    });

    const { result } = renderHook(() => useCalls());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Verify NONE of the filters were reset
    const storeState = useCallStore.getState();
    expect(storeState.filters.page).toBe(3);
    expect(storeState.filters.page_size).toBe(100);
    expect(storeState.filters.companyId).toBe(5);
    expect(storeState.filters.projectId).toBe(10);
    expect(storeState.filters.agentId).toBe("15");
    expect(storeState.filters.date_from).toBe("2024-06-01");
    expect(storeState.filters.date_to).toBe("2024-06-30");
      expect(storeState.filters.flagged).toEqual(["medium"]);
    expect(storeState.filters.sortBy).toBe("dateTime");
    expect(storeState.filters.sortOrder).toBe("desc");
  });
});

