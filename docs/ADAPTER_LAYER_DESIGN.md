# Adapter Layer Design for BFF Integration

**Date:** 2025-01-27
**Purpose:** Design an adapter layer to handle BFF response format differences and path mismatches

---

## Executive Summary

**Problem:** BFF uses different response formats and endpoint paths than what frontend expects
**Solution:** Create adapter layer that transforms BFF responses to frontend-expected format
**Approach:** Intercept API responses and transform them transparently
**Location:** `src/lib/bff-adapter.ts` and `src/api/client.ts`

---

## Response Format Differences

### Reference Data Endpoints

**BFF Response:**
```typescript
{
  data: [
    { id: "1", name: "Company A" },
    { id: "2", name: "Company B" }
  ],
  meta: {
    count: 2,
    cached: false
  }
}
```

**Frontend Expects:**
```typescript
[
  { id: "1", name: "Company A" },
  { id: "2", name: "Company B" }
]
```

**Solution:** Unwrap `response.data` for reference data endpoints

### Call Detail Endpoint

**BFF Response (Enriched):**
```typescript
{
  id: "01234",
  transactionId: "txn-01234",
  callId: "01234",
  company: { id: "1", name: "Company A" },  // Enriched
  project: { id: "1", name: "Project BASE" },
  agent: { id: "1", name: "Sean Cox", email: "..." },
  summary: "...",
  scores: { aiScore: 85, finalScore: 90, ... },
  // ... enriched structure
}
```

**Frontend Expects (from JSON Server):**
```typescript
{
  id: "01234",
  transactionId: "txn-01234",
  callId: "01234",
  companyId: 1,  // Just ID
  projectId: 1,  // Just ID
  agentName: "Sean Cox",  // Just name
  // ... flat structure
}
```

**Solution:** Transform enriched structure to flat structure OR update frontend to use enriched structure (better long-term)

### Calls List Endpoint

**BFF Response:**
```typescript
{
  data: [
    {
      id: "01234",
      company: { id: "1", name: "Company A" },
      scores: { aiScore: 85, ... },
      // ... enriched
    }
  ],
  meta: {
    total: 100,
    page: 1,
    page_size: 20,
    total_pages: 5
  }
}
```

**Frontend Expects:**
```typescript
[
  {
    id: "01234",
    companyId: 1,
    // ... flat structure
  }
]
```

**Solution:** Unwrap and optionally flatten structure

---

## Adapter Layer Architecture

### Option A: Response Interceptor (Recommended)

**Location:** `src/api/client.ts`
**Approach:** Intercept Axios responses and transform before returning to callers

**Pros:**
- Transparent to API functions
- Single point of transformation
- Easy to enable/disable

**Cons:**
- Need to identify which endpoints need transformation
- May need endpoint-specific logic

### Option B: Adapter Functions

**Location:** `src/lib/bff-adapter.ts`
**Approach:** Create adapter functions that wrap API calls

**Pros:**
- Explicit transformation
- Easy to test
- Can handle complex transformations

**Cons:**
- Need to update all API functions
- More code changes

### Option C: Hybrid Approach (Recommended)

**Location:** `src/api/client.ts` + `src/lib/bff-adapter.ts`
**Approach:** Use interceptor for simple unwrapping, adapter functions for complex transformations

---

## Implementation Design

### 1. BFF Adapter Utility

**File:** `src/lib/bff-adapter.ts`

```typescript
/**
 * BFF Adapter Utilities
 * Transforms BFF responses to frontend-expected format
 */

/**
 * Check if response is BFF wrapped format
 */
export function isBffWrappedResponse<T>(response: unknown): response is {
  data: T;
  meta: { count?: number; cached?: boolean; [key: string]: unknown };
} {
  return (
    typeof response === 'object' &&
    response !== null &&
    'data' in response &&
    'meta' in response
  );
}

/**
 * Unwrap BFF response (extract data from { data, meta } structure)
 */
export function unwrapBffResponse<T>(response: unknown): T {
  if (isBffWrappedResponse<T>(response)) {
    return response.data;
  }
  // If not wrapped, return as-is (for backward compatibility)
  return response as T;
}

/**
 * Transform BFF call detail to frontend format
 * Option 1: Flatten enriched structure (backward compatible)
 * Option 2: Return enriched structure (better, requires frontend updates)
 */
export function transformBffCallDetail(bffCall: BffCallDetail): FrontendCall {
  // Option 1: Flatten (backward compatible)
  return {
    id: bffCall.id,
    callId: bffCall.callId,
    transactionId: bffCall.transactionId,
    companyId: typeof bffCall.company === 'object' ? bffCall.company.id : bffCall.company,
    projectId: typeof bffCall.project === 'object' ? bffCall.project.id : bffCall.project,
    agentName: typeof bffCall.agent === 'object' ? bffCall.agent.name : bffCall.agent,
    // Map other fields...
  };

  // Option 2: Return enriched (better)
  // return bffCall; // Frontend adapts to use enriched structure
}

/**
 * Transform BFF calls list to frontend format
 */
export function transformBffCallsList(bffResponse: BffCallsListResponse): FrontendCallsResponse {
  const unwrapped = unwrapBffResponse<BffCallListItem[]>(bffResponse);

  // Option 1: Flatten each item
  const flattened = unwrapped.map(transformBffCallListItem);

  // Option 2: Return enriched (better)
  // return unwrapped;

  return flattened;
}

/**
 * Transform BFF call list item
 */
function transformBffCallListItem(item: BffCallListItem): FrontendCall {
  return {
    id: item.id,
    callId: item.callId,
    transactionId: item.transactionId,
    companyId: typeof item.company === 'object' ? item.company.id : item.company,
    projectId: typeof item.project === 'object' ? item.project.id : item.project,
    agentName: typeof item.agent === 'object' ? item.agent.name : item.agent,
    // Map other fields...
  };
}
```

### 2. API Client Interceptor

**File:** `src/api/client.ts`

```typescript
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { unwrapBffResponse, isBffWrappedResponse } from '@/lib/bff-adapter';
import { getApiBaseUrl } from '@/lib/api-helpers';

// Reference data endpoints that use wrapped format
const BFF_WRAPPED_ENDPOINTS = [
  '/api/v1/companies',
  '/api/v1/teams',
  '/api/v1/projects',
  '/api/v1/agents',
  '/api/v1/roles',
  '/api/v1/users',
  '/api/v1/profiles',
  '/api/v1/notifications',
];

// Endpoints that need special transformation
const BFF_TRANSFORM_ENDPOINTS = {
  '/api/v1/calls': 'callsList',
  '/api/v1/call-summaries': 'callSummariesList',
  '/api/v1/calls/:callId': 'callDetail',
};

export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to unwrap BFF responses
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const url = response.config.url || '';

    // Check if this is a BFF wrapped endpoint
    const isWrappedEndpoint = BFF_WRAPPED_ENDPOINTS.some(endpoint =>
      url.includes(endpoint)
    );

    if (isWrappedEndpoint && isBffWrappedResponse(response.data)) {
      // Unwrap the response
      response.data = unwrapBffResponse(response.data);
    }

    // Handle special transformations
    if (url.includes('/api/v1/calls/') && !url.includes('/audio')) {
      // Call detail endpoint - transform if needed
      // For now, return as-is (frontend will adapt)
    }

    if (url.includes('/api/v1/calls') && !url.match(/\/api\/v1\/calls\/[^/]+$/)) {
      // Calls list endpoint - unwrap
      if (isBffWrappedResponse(response.data)) {
        response.data = unwrapBffResponse(response.data);
      }
    }

    return response;
  },
  (error) => {
    // Handle BFF error format
    if (error.response?.data?.error) {
      const bffError = error.response.data.error;
      error.message = bffError.message || error.message;
      error.code = bffError.code;
    }
    return Promise.reject(error);
  }
);
```

### 3. Endpoint Path Adapter

**File:** `src/constants/api.ts` or `src/lib/api-helpers.ts`

```typescript
/**
 * Check if we're using BFF
 */
export function isUsingBff(): boolean {
  const baseUrl = getApiBaseUrl();
  return baseUrl.includes('3002') || baseUrl.includes('/api/v1');
}

/**
 * Convert frontend endpoint path to BFF path
 */
export function toBffPath(path: string): string {
  if (!isUsingBff()) {
    return path; // Return as-is if not using BFF
  }

  // Convert to lowercase
  let bffPath = path.toLowerCase();

  // Add /api/v1 prefix if not present
  if (!bffPath.startsWith('/api/v1')) {
    bffPath = `/api/v1${bffPath}`;
  }

  // Handle special cases
  const pathMappings: Record<string, string> = {
    '/api/v1/calls/:id': '/api/v1/calls/:callId',
    '/api/v1/callsummary': '/api/v1/call-summaries',
    '/api/v1/ingestaudio': '/api/v1/uploads',
  };

  return pathMappings[bffPath] || bffPath;
}
```

### 4. Updated API Endpoints

**File:** `src/constants/api.ts`

```typescript
/**
 * API endpoint constants
 * These will be converted to BFF format when using BFF
 */
export const API_ENDPOINTS = {
  // Calls
  CALLS: '/Calls',
  CALL_SUMMARY: '/CallSummary',

  // Reference data
  COMPANIES: '/Companies',
  PROJECTS: '/Projects',
  TEAMS: '/Teams',
  ROLES: '/Roles',
  USERS: '/Users',
  AGENTS: '/Agents',
  PROFILES: '/Profiles',
  NOTIFICATIONS: '/Notifications',
  CONFIGURATIONS: '/Configurations',

  // .NET API endpoints
  INGEST_AUDIO: '/IngestAudio',
  AUDIOS: '/Audios',
} as const;

/**
 * Get BFF-compatible endpoint path
 */
export function getBffEndpoint(path: string): string {
  if (isUsingBff()) {
    return toBffPath(path);
  }
  return path;
}
```

### 5. Updated Endpoints Helper

**File:** `src/api/endpoints.ts`

```typescript
import { API_ENDPOINTS } from '@/constants/api';
import { getApiBaseUrl, isUsingBff, toBffPath } from '@/lib/api-helpers';

export function getEndpoint(path: string): string {
  const baseUrl = getApiBaseUrl();
  let endpointPath = path;

  // Convert to BFF format if using BFF
  if (isUsingBff()) {
    endpointPath = toBffPath(path);
  }

  return `${baseUrl}${endpointPath}`;
}

export const endpoints = {
  // Calls
  calls: () => getEndpoint(API_ENDPOINTS.CALLS),
  callById: (id: string) => {
    const path = isUsingBff()
      ? `/api/v1/calls/${id}`
      : `${API_ENDPOINTS.CALLS}/${id}`;
    return getEndpoint(path);
  },
  callSummary: () => getEndpoint(API_ENDPOINTS.CALL_SUMMARY),

  // Reference data
  companies: () => getEndpoint(API_ENDPOINTS.COMPANIES),
  projects: () => getEndpoint(API_ENDPOINTS.PROJECTS),
  teams: () => getEndpoint(API_ENDPOINTS.TEAMS),
  roles: () => getEndpoint(API_ENDPOINTS.ROLES),
  users: () => getEndpoint(API_ENDPOINTS.USERS),
  agents: () => getEndpoint(API_ENDPOINTS.AGENTS),
  profiles: () => getEndpoint(API_ENDPOINTS.PROFILES),
  notifications: () => getEndpoint(API_ENDPOINTS.NOTIFICATIONS),
  configurations: () => getEndpoint(API_ENDPOINTS.CONFIGURATIONS),

  // Uploads
  ingestAudio: () => {
    const path = isUsingBff()
      ? '/api/v1/uploads'
      : API_ENDPOINTS.INGEST_AUDIO;
    return getEndpoint(path);
  },
  audios: () => getEndpoint(API_ENDPOINTS.AUDIOS),
} as const;
```

---

## Migration Strategy

### Phase 1: Setup Adapter Infrastructure
1. Create `bff-adapter.ts` with utility functions
2. Update `api/client.ts` with response interceptor
3. Add BFF detection logic
4. Test with mock BFF responses

### Phase 2: Update Endpoint Paths
1. Update `api/endpoints.ts` to use BFF paths when BFF is active
2. Test path conversion
3. Ensure backward compatibility with mock servers

### Phase 3: Handle Response Format Differences
1. Unwrap reference data responses
2. Transform call detail responses (choose flatten vs enrich)
3. Handle calls list responses
4. Test each endpoint

### Phase 4: Error Handling
1. Map BFF error format to frontend error format
2. Test error scenarios
3. Ensure error messages are user-friendly

### Phase 5: Testing
1. Test with BFF running
2. Test with mock servers (backward compatibility)
3. Test error scenarios
4. Performance testing

---

## Configuration

### Environment-Based Toggle

**File:** `.env` or `src/lib/api-helpers.ts`

```typescript
export function isUsingBff(): boolean {
  // Check environment variable
  if (import.meta.env.VITE_USE_BFF === 'true') {
    return true;
  }

  // Or check base URL
  const baseUrl = getApiBaseUrl();
  return baseUrl.includes('3002');
}
```

**Usage:**
```bash
# .env
VITE_USE_BFF=true
VITE_API_BASE_URL=http://localhost:3002
```

---

## Type Definitions

**File:** `src/types/bff.ts` (new)

```typescript
/**
 * BFF Response Wrapper
 */
export interface BffResponse<T> {
  data: T;
  meta: {
    count?: number;
    cached?: boolean;
    total?: number;
    page?: number;
    page_size?: number;
    total_pages?: number;
    [key: string]: unknown;
  };
}

/**
 * BFF Error Response
 */
export interface BffErrorResponse {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  message?: string;
}

/**
 * BFF Call Detail (enriched)
 */
export interface BffCallDetail {
  id: string;
  callId: string;
  transactionId: string;
  company: { id: string; name: string };
  project: { id: string; name: string };
  agent: { id: string; name: string; email?: string };
  summary: string;
  scores: {
    aiScore: number;
    finalScore: number | null;
    isOverridden: boolean;
    sections: Array<{ name: string; score: number; weight: number }>;
  };
  // ... other enriched fields
}
```

---

## Testing Strategy

### Unit Tests

**File:** `src/lib/__tests__/bff-adapter.test.ts`

```typescript
describe('BFF Adapter', () => {
  describe('unwrapBffResponse', () => {
    it('should unwrap wrapped response', () => {
      const wrapped = { data: [1, 2, 3], meta: { count: 3 } };
      expect(unwrapBffResponse(wrapped)).toEqual([1, 2, 3]);
    });

    it('should return as-is if not wrapped', () => {
      const unwrapped = [1, 2, 3];
      expect(unwrapBffResponse(unwrapped)).toEqual([1, 2, 3]);
    });
  });

  // More tests...
});
```

### Integration Tests

Test with actual BFF responses to ensure transformation works correctly.

---

## Benefits

1. **Backward Compatible:** Works with both BFF and mock servers
2. **Transparent:** API functions don't need to change
3. **Testable:** Adapter logic is isolated and testable
4. **Flexible:** Easy to add new transformations
5. **Type Safe:** TypeScript types ensure correctness

---

## Risks & Mitigations

### Risk 1: Performance Overhead
**Mitigation:** Adapter is lightweight, minimal overhead

### Risk 2: Complex Transformations
**Mitigation:** Start simple, add complexity as needed

### Risk 3: Breaking Changes
**Mitigation:** Feature flag to enable/disable BFF mode

---

## Conclusion

The adapter layer provides a clean separation between BFF response format and frontend expectations. It allows gradual migration while maintaining backward compatibility with mock servers.

**Recommended Approach:** Start with simple unwrapping for reference data, then add more complex transformations as needed.

---

_Generated as part of BFF Integration Readiness Assessment_




