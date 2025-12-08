# Frontend Integration Testing Guide

This guide explains how to add integration tests for end-to-end user flows in the AQUA MVP frontend.

## Overview

Integration tests verify that multiple components work together correctly, simulating real user journeys like:

- Upload → View in Library → Open Details → Save QC Feedback
- Filter Calls → Navigate to Details → Return with Filters Preserved
- Role Selection → Access Role-Specific Views

## Setup

### 1. Test Utilities

Create a test utilities file for common setup:

```typescript
// src/test/utils/test-utils.tsx
import { render, RenderOptions } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { ReactElement } from "react";
import { useProfileStore } from "@/store/profileStore";
import { useCallStore } from "@/store/useCallStore";

/**
 * Custom render function that wraps components with required providers
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    initialRoute = "/",
    initialProfile = null,
    initialCallState = {},
    ...renderOptions
  }: {
    initialRoute?: string;
    initialProfile?:
      | ReturnType<typeof useProfileStore.getState>["selectedProfile"]
      | null;
    initialCallState?: Partial<ReturnType<typeof useCallStore.getState>>;
  } & Omit<RenderOptions, "wrapper"> = {}
) {
  // Set initial profile if provided
  if (initialProfile) {
    useProfileStore.getState().setSelectedProfile(initialProfile);
  }

  // Set initial call store state if provided
  if (Object.keys(initialCallState).length > 0) {
    useCallStore.setState(initialCallState);
  }

  // Mock window.location for routing
  window.history.pushState({}, "Test page", initialRoute);

  function Wrapper({ children }: { children: React.ReactNode }) {
    return <BrowserRouter>{children}</BrowserRouter>;
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Mock API responses helper
 */
export function createMockApiResponse<T>(data: T, meta?: unknown) {
  return {
    data: {
      data,
      meta: meta || {},
    },
  };
}

/**
 * Wait for async operations to complete
 */
export async function waitForAsync() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}
```

### 2. API Mock Helpers

Create helpers for mocking API responses consistently:

```typescript
// src/test/utils/api-mocks.ts
import { vi } from "vitest";
import { apiClient } from "@/api/client";
import type { CallListItem, CallDetailsResponse } from "@/types";

/**
 * Mock successful calls list response
 */
export function mockCallsListResponse(calls: CallListItem[] = []) {
  vi.mocked(apiClient.get).mockResolvedValueOnce({
    data: {
      data: calls,
      meta: {
        count: calls.length,
        page: 1,
        pageSize: 20,
        totalPages: Math.ceil(calls.length / 20),
      },
    },
  } as never);
}

/**
 * Mock successful call details response
 */
export function mockCallDetailsResponse(call: CallDetailsResponse) {
  vi.mocked(apiClient.get).mockResolvedValueOnce({
    data: {
      data: call,
    },
  } as never);
}

/**
 * Mock API error response
 */
export function mockApiError(status: number, message: string) {
  vi.mocked(apiClient.get).mockRejectedValueOnce({
    response: {
      status,
      data: { error: message },
    },
  } as never);
}
```

## Integration Test Examples

### Example 1: Upload → Library → Details Flow

```typescript
// src/features/calls/__tests__/integration.upload-to-details.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/utils/test-utils";
import { CallLibrary } from "../components/CallLibrary";
import { CallDetail } from "../components/CallDetail";
import { apiClient } from "@/api/client";
import {
  mockCallsListResponse,
  mockCallDetailsResponse,
} from "@/test/utils/api-mocks";
import { PROFILES } from "@/features/intro/constants/profiles";

// Mock API client
vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
  handleApiError: vi.fn((err) => err),
}));

// Mock upload API
vi.mock("@/api/audio", () => ({
  ingestAudio: vi.fn(),
}));

describe("Integration: Upload → Library → Details Flow", () => {
  const qcProfile = PROFILES.find((p) => p.id === "qc")!;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should complete full flow: upload → view in library → open details", async () => {
    const user = userEvent.setup();

    // Step 1: Render Call Library with QC profile
    const { rerender } = renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    // Step 2: Mock calls list response
    const mockCalls = [
      {
        id: "1",
        callId: "call-123",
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

    // Wait for calls to load
    await waitFor(() => {
      expect(screen.getByText("call-123")).toBeInTheDocument();
    });

    // Step 3: Click on call row to open details
    const callRow = screen.getByText("call-123").closest("tr");
    expect(callRow).toBeInTheDocument();

    await user.click(callRow!);

    // Step 4: Mock call details response
    const mockCallDetails = {
      id: "1",
      callId: "call-123",
      transactionId: "txn-123",
      status: "done" as const,
      dateTime: "2024-01-01T10:00:00Z",
      duration: 300,
      company: { id: "1", name: "Acme Corp" },
      project: { id: "1", name: "Project A" },
      agent: { id: "1", name: "John Doe" },
      summary: "Test call summary",
      scores: {
        aiScore: 85,
        finalScore: null,
        confidence: 0.9,
      },
      flags: [],
      transcripts: {
        diarized: [],
        raw: "Full transcript text",
      },
      sentiment: {
        summary: "Positive",
        sentiment: [],
      },
      qcFeedback: {
        summary: null,
        lastUpdatedBy: null,
        lastUpdatedAt: null,
      },
      audioUrl: "https://example.com/audio.mp3",
    };

    mockCallDetailsResponse(mockCallDetails);

    // Step 5: Verify details page renders
    await waitFor(() => {
      expect(screen.getByText("Test call summary")).toBeInTheDocument();
    });

    // Verify scores are displayed
    expect(screen.getByText(/85/i)).toBeInTheDocument();
  });
});
```

### Example 2: Filter Preservation Flow

```typescript
// src/features/calls/__tests__/integration.filter-preservation.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/utils/test-utils";
import { CallLibrary } from "../components/CallLibrary";
import { apiClient } from "@/api/client";
import { mockCallsListResponse } from "@/test/utils/api-mocks";
import { useCallStore } from "@/store/useCallStore";
import { PROFILES } from "@/features/intro/constants/profiles";

vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
  },
  handleApiError: vi.fn((err) => err),
}));

describe("Integration: Filter Preservation Flow", () => {
  const qcProfile = PROFILES.find((p) => p.id === "qc")!;

  beforeEach(() => {
    vi.clearAllMocks();
    useCallStore.setState({
      filters: { page: 1, page_size: 20 },
    });
  });

  it("should preserve filters when navigating to details and back", async () => {
    const user = userEvent.setup();

    // Step 1: Set initial filters
    useCallStore.setState({
      filters: {
        page: 1,
        page_size: 20,
        companyId: 1,
        projectId: 2,
        date_from: "2024-01-01",
        sortBy: "score",
        sortOrder: "desc",
      },
    });

    // Step 2: Render library with filters
    renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    // Step 3: Mock filtered calls response
    const mockCalls = [
      {
        id: "1",
        callId: "call-123",
        dateTime: "2024-01-01T10:00:00Z",
        duration: 300,
        agent: { id: "1", name: "John Doe" },
        company: { id: "1", name: "Acme Corp" },
        project: { id: "2", name: "Project B" },
        aiScore: 90,
        finalScore: null,
        flags: [],
        status: "done" as const,
      },
    ];

    mockCallsListResponse(mockCalls);

    // Wait for calls to load
    await waitFor(() => {
      expect(screen.getByText("call-123")).toBeInTheDocument();
    });

    // Step 4: Verify API was called with correct filters
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("companyId=1")
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("projectId=2")
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("dateFrom=2024-01-01")
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("sortBy=score")
    );
    expect(apiClient.get).toHaveBeenCalledWith(
      expect.stringContaining("sortOrder=desc")
    );

    // Step 5: Navigate to details (simulate click)
    const callRow = screen.getByText("call-123").closest("tr");
    await user.click(callRow!);

    // Step 6: Navigate back (simulate back button)
    // In real app, this would use router.navigate(-1)
    // For test, we can verify scroll position was saved
    const savedScroll = sessionStorage.getItem("calls-library-scroll-position");
    expect(savedScroll).toBeTruthy();

    // Step 7: Verify filters are still in store
    const storeState = useCallStore.getState();
    expect(storeState.filters.companyId).toBe(1);
    expect(storeState.filters.projectId).toBe(2);
    expect(storeState.filters.date_from).toBe("2024-01-01");
    expect(storeState.filters.sortBy).toBe("score");
  });
});
```

### Example 3: QC Feedback Save Flow

```typescript
// src/features/calls/__tests__/integration.qc-feedback-flow.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "@/test/utils/test-utils";
import { CallDetail } from "../components/CallDetail";
import { apiClient } from "@/api/client";
import { mockCallDetailsResponse } from "@/test/utils/api-mocks";
import { PROFILES } from "@/features/intro/constants/profiles";
import { useCallStore } from "@/store/useCallStore";

vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
  handleApiError: vi.fn((err) => err),
}));

describe("Integration: QC Feedback Save Flow", () => {
  const qcProfile = PROFILES.find((p) => p.id === "qc")!;

  beforeEach(() => {
    vi.clearAllMocks();
    useCallStore.setState({
      qcChangeTimestamp: null,
    });
  });

  it("should save QC feedback and show it in read-only view", async () => {
    const user = userEvent.setup();

    // Step 1: Mock initial call details (no feedback)
    const initialCallDetails = {
      id: "1",
      callId: "call-123",
      transactionId: "txn-123",
      status: "done" as const,
      dateTime: "2024-01-01T10:00:00Z",
      duration: 300,
      company: { id: "1", name: "Acme Corp" },
      project: { id: "1", name: "Project A" },
      agent: { id: "1", name: "John Doe" },
      summary: "Test call summary",
      scores: {
        aiScore: 85,
        finalScore: null,
        confidence: 0.9,
      },
      flags: [],
      transcripts: {
        diarized: [],
        raw: "Full transcript text",
      },
      sentiment: {
        summary: "Positive",
        sentiment: [],
      },
      qcFeedback: {
        summary: null,
        lastUpdatedBy: null,
        lastUpdatedAt: null,
      },
      audioUrl: "https://example.com/audio.mp3",
    };

    mockCallDetailsResponse(initialCallDetails);

    // Step 2: Render call details as QC
    renderWithProviders(<CallDetail />, {
      initialProfile: qcProfile,
    });

    // Wait for call to load
    await waitFor(() => {
      expect(screen.getByText("Test call summary")).toBeInTheDocument();
    });

    // Step 3: Navigate to Overrides tab
    const overridesTab = screen.getByRole("tab", { name: /overrides/i });
    await user.click(overridesTab);

    // Step 4: Find and fill QC feedback textarea
    await waitFor(() => {
      const textarea = screen.getByPlaceholderText(/enter manual summary/i);
      expect(textarea).toBeInTheDocument();
      return textarea;
    });

    const textarea = screen.getByPlaceholderText(/enter manual summary/i);
    await user.type(
      textarea,
      "Agent needs to improve greeting and verification."
    );

    // Step 5: Click Save button
    const saveButton = screen.getByRole("button", { name: /save/i });
    await user.click(saveButton);

    // Step 6: Confirm in dialog
    await waitFor(() => {
      expect(screen.getByText(/confirm save/i)).toBeInTheDocument();
    });

    const confirmButton = screen.getByRole("button", { name: /confirm/i });
    await user.click(confirmButton);

    // Step 7: Mock successful save response
    vi.mocked(apiClient.post).mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          callId: "call-123",
          summary: "Agent needs to improve greeting and verification.",
          savedAt: "2024-01-01T12:00:00Z",
          savedBy: "qc-user",
        },
      },
    } as never);

    // Step 8: Wait for success message
    await waitFor(() => {
      expect(
        screen.getByText(/qc feedback saved successfully/i)
      ).toBeInTheDocument();
    });

    // Step 9: Verify feedback is displayed
    expect(
      screen.getByText(/agent needs to improve greeting/i)
    ).toBeInTheDocument();

    // Step 10: Verify cache was invalidated
    const storeState = useCallStore.getState();
    expect(storeState.qcChangeTimestamp).toBeTruthy();
  });
});
```

### Example 4: Role-Based Access Flow

```typescript
// src/features/calls/__tests__/integration.role-based-access.test.tsx
import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "@/test/utils/test-utils";
import { CallLibrary } from "../components/CallLibrary";
import { CallDetail } from "../components/CallDetail";
import { apiClient } from "@/api/client";
import {
  mockCallsListResponse,
  mockCallDetailsResponse,
} from "@/test/utils/api-mocks";
import { PROFILES } from "@/features/intro/constants/profiles";

vi.mock("@/api/client", () => ({
  apiClient: {
    get: vi.fn(),
  },
  handleApiError: vi.fn((err) => err),
}));

describe("Integration: Role-Based Access Flow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should show upload button for QC role but not for CSA role", async () => {
    // Test QC role
    const qcProfile = PROFILES.find((p) => p.id === "qc")!;
    const { rerender } = renderWithProviders(<CallLibrary />, {
      initialProfile: qcProfile,
    });

    mockCallsListResponse([]);

    await waitFor(() => {
      const uploadButton = screen.queryByRole("button", { name: /upload/i });
      expect(uploadButton).toBeInTheDocument();
    });

    // Test CSA role
    const csaProfile = PROFILES.find((p) => p.id === "csa")!;
    rerender(
      renderWithProviders(<CallLibrary />, {
        initialProfile: csaProfile,
      }).container
    );

    await waitFor(() => {
      const uploadButton = screen.queryByRole("button", { name: /upload/i });
      expect(uploadButton).not.toBeInTheDocument();
    });
  });

  it("should show read-only view for CSA role in call details", async () => {
    const csaProfile = PROFILES.find((p) => p.id === "csa")!;

    const mockCallDetails = {
      id: "1",
      callId: "call-123",
      transactionId: "txn-123",
      status: "done" as const,
      dateTime: "2024-01-01T10:00:00Z",
      duration: 300,
      company: { id: "1", name: "Acme Corp" },
      project: { id: "1", name: "Project A" },
      agent: { id: "1", name: "John Doe" },
      summary: "Test call summary",
      scores: {
        aiScore: 85,
        finalScore: null,
        confidence: 0.9,
      },
      flags: [],
      transcripts: {
        diarized: [],
        raw: "Full transcript text",
      },
      sentiment: {
        summary: "Positive",
        sentiment: [],
      },
      qcFeedback: {
        summary: "QC feedback text",
        lastUpdatedBy: "qc-user",
        lastUpdatedAt: "2024-01-01T12:00:00Z",
      },
      audioUrl: "https://example.com/audio.mp3",
    };

    mockCallDetailsResponse(mockCallDetails);

    renderWithProviders(<CallDetail />, {
      initialProfile: csaProfile,
    });

    await waitFor(() => {
      expect(screen.getByText("Test call summary")).toBeInTheDocument();
    });

    // Verify QC feedback is shown but read-only
    expect(screen.getByText("QC feedback text")).toBeInTheDocument();

    // Verify Overrides tab is not shown for CSA
    const overridesTab = screen.queryByRole("tab", { name: /overrides/i });
    expect(overridesTab).not.toBeInTheDocument();
  });
});
```

## Running Integration Tests

### Run all tests:

```bash
npm test
```

### Run only integration tests:

```bash
npm test -- integration
```

### Run with UI:

```bash
npm run test:ui
```

### Run with coverage:

```bash
npm run test:coverage
```

## Best Practices

1. **Test User Journeys, Not Implementation Details**

   - Focus on what users do, not how components are structured
   - Test complete flows, not isolated component behavior

2. **Use Realistic Data**

   - Mock API responses that match real API contract
   - Use data that represents actual use cases

3. **Test Error Scenarios**

   - Include tests for API failures, network errors, validation errors
   - Verify error messages are user-friendly

4. **Test State Preservation**

   - Verify filters, scroll position, and form data persist correctly
   - Test navigation back/forward behavior

5. **Test Role-Based Access**

   - Verify different roles see appropriate UI
   - Test read-only vs editable views

6. **Keep Tests Fast**

   - Mock external dependencies
   - Use `waitFor` instead of fixed timeouts
   - Clean up state between tests

7. **Test Accessibility**
   - Verify keyboard navigation works
   - Check ARIA attributes are correct
   - Test with screen reader patterns

## File Structure

```
src/
├── test/
│   ├── setup.ts                    # Test setup (already exists)
│   └── utils/
│       ├── test-utils.tsx          # Render helpers
│       └── api-mocks.ts            # API mocking helpers
└── features/
    └── calls/
        └── __tests__/
            ├── integration.upload-to-details.test.tsx
            ├── integration.filter-preservation.test.tsx
            ├── integration.qc-feedback-flow.test.tsx
            └── integration.role-based-access.test.tsx
```

## Next Steps

1. Create the test utility files (`test-utils.tsx`, `api-mocks.ts`)
2. Add integration tests for critical user flows
3. Add tests for error scenarios
4. Add tests for edge cases (empty states, loading states)
5. Consider adding visual regression tests if needed
