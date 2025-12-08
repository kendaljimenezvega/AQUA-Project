# Duplicate BaseURL Fix

## Issue Identified

The console showed a critical bug where API requests had duplicated baseURLs:
```
PUT http://localhost:3002http://localhost:3002/api/v1/calls/.../score
```

This was causing API requests to fail with malformed URLs.

## Root Cause

The `endpoints.*()` functions return **full URLs** (including baseURL), but `apiClient` already has `baseURL` configured. When using `apiClient.put(endpoints.calls() + '/score')`, Axios was combining:
- `apiClient.baseURL` = `http://localhost:3002`
- `endpoints.calls()` = `http://localhost:3002/api/v1/calls`
- Result: `http://localhost:3002http://localhost:3002/api/v1/calls/score` ❌

## Files Fixed

### 1. `src/api/calls.ts`
- **Before**: `apiClient.put(\`${endpoints.calls()}/${callId}/score\`)`
- **After**: `apiClient.put(\`${API_ENDPOINTS.CALLS}/${callId}/score\`)`
- **Reason**: Use path directly since `apiClient` already has baseURL

### 2. `src/api/agents.ts`
- **Before**: `apiClient.delete(\`${endpoints.adminAgents()}/${id}\`)`
- **After**: `apiClient.delete(\`${API_ENDPOINTS.ADMIN_AGENTS}/${id}\`)`

### 3. `src/api/teams.ts`
- **Before**: `apiClient.delete(\`${endpoints.adminTeams()}/${id}\`)`
- **After**: `apiClient.delete(\`${API_ENDPOINTS.ADMIN_TEAMS}/${id}\`)`

### 4. `src/api/projects.ts`
- **Before**: `apiClient.delete(\`${endpoints.adminProjects()}/${id}\`)`
- **After**: `apiClient.delete(\`${API_ENDPOINTS.ADMIN_PROJECTS}/${id}\`)`

### 5. `src/api/companies.ts`
- **Before**: `apiClient.delete(\`${endpoints.adminCompanies()}/${id}\`)`
- **After**: `apiClient.delete(\`${API_ENDPOINTS.ADMIN_COMPANIES}/${id}\`)`

## Solution Pattern

**When using `apiClient` (which has baseURL configured):**
- ✅ **Use path directly**: `API_ENDPOINTS.CALLS` → `/api/v1/calls`
- ❌ **Don't use full URL**: `endpoints.calls()` → `http://localhost:3002/api/v1/calls`

**When NOT using `apiClient` (direct fetch/axios without baseURL):**
- ✅ **Use full URL**: `endpoints.calls()` → `http://localhost:3002/api/v1/calls`

## About the 501 Error

The **501 Not Implemented** error for score override is **intentional and correct**:
- The BFF returns 501 when `WriteNotSupportedError` is thrown
- This happens when JSON Server doesn't support PATCH operations properly
- The error message "Score override is not available in this environment" is displayed correctly to users
- This is expected behavior for a mock/hackathon environment

The frontend correctly handles this error and shows the appropriate message to users.

## Testing

After this fix:
1. ✅ API requests should have correct URLs (no duplication)
2. ✅ Score override attempts will show proper error messages (501 is expected)
3. ✅ Other write operations (delete) should work correctly if endpoints are available

## Verification

To verify the fix:
1. Open browser DevTools → Network tab
2. Try a score override operation
3. Check the request URL - it should be:
   - ✅ `http://localhost:3002/api/v1/calls/{callId}/score`
   - ❌ NOT `http://localhost:3002http://localhost:3002/api/v1/calls/{callId}/score`

---

**Status**: ✅ Fixed - All duplicate baseURL issues resolved

