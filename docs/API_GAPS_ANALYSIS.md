# API Gaps Analysis: Frontend Needs vs BFF Exposed Endpoints

**Date:** 2025-01-27
**Purpose:** Document all API endpoints the frontend needs that the BFF does not currently expose, and identify format mismatches

---

## Executive Summary

**Total Frontend Endpoints Needed:** 15
**BFF Endpoints Exposed:** 20+
**Gaps Identified:** 6 critical missing endpoints + format mismatches

**Key Findings:**
- ✅ Most reference data endpoints exist in BFF (but format differs)
- ❌ Calls list endpoint missing (only single call by ID exists)
- ❌ Users endpoint exists but at different path
- ❌ Profiles, Notifications, Configurations not exposed
- ⚠️ Response format mismatch: BFF wraps in `{ data, meta }`, frontend expects arrays
- ⚠️ Endpoint path mismatch: BFF uses `/api/v1/` prefix + lowercase, frontend uses uppercase

---

## Endpoint Comparison Matrix

### Reference Data Endpoints

| Frontend Needs | BFF Exposed | Status | Notes |
|----------------|-------------|--------|-------|
| `GET /Companies` | `GET /api/v1/companies` | ⚠️ **Format Mismatch** | BFF wraps in `{ data, meta }` |
| `GET /Projects` | `GET /api/v1/projects` | ⚠️ **Format Mismatch** | BFF wraps in `{ data, meta }` |
| `GET /Teams` | `GET /api/v1/teams` | ⚠️ **Format Mismatch** | BFF wraps in `{ data, meta }` |
| `GET /Agents` | `GET /api/v1/agents` | ⚠️ **Format Mismatch** | BFF wraps in `{ data, meta }` |
| `GET /Roles` | `GET /api/v1/roles` | ⚠️ **Format Mismatch** | BFF wraps in `{ data, meta }` |
| `GET /Users` | `GET /api/v1/users` | ✅ **Exists** | In auth routes, format may differ |
| `GET /Profiles` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has API but BFF doesn't expose |
| `GET /Notifications` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has API but BFF doesn't expose |
| `GET /Configurations` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has API but BFF doesn't expose |

### Call Endpoints

| Frontend Needs | BFF Exposed | Status | Notes |
|----------------|-------------|--------|-------|
| `GET /Calls?filters...` | ❌ **Not Exposed** | 🔴 **Critical Missing** | Frontend uses `getCalls()` with filters |
| `GET /Calls/:id` | `GET /api/v1/calls/:callId` | ⚠️ **Format Mismatch** | BFF aggregates data, different structure |
| `GET /CallSummary?filters...` | ❌ **Not Exposed** | 🟡 **Missing** | Frontend uses `getCallSummary()` |
| `GET /Calls/:id/audio` | `GET /api/v1/calls/:callId/audio` | ✅ **Exists** | Audio streaming endpoint |

### Upload Endpoints

| Frontend Needs | BFF Exposed | Status | Notes |
|----------------|-------------|--------|-------|
| `POST /IngestAudio` | `POST /api/v1/uploads` | ⚠️ **Path/Format Diff** | BFF uses different path and metadata format |
| `GET /Audios?transactionId=...` | `GET /api/v1/uploads/:transactionId` | ⚠️ **Path Diff** | BFF uses path param instead of query |

### Admin Endpoints (CRUD Operations)

| Frontend Needs | BFF Exposed | Status | Notes |
|----------------|-------------|--------|-------|
| `POST /Companies` | `POST /api/v1/admin/companies` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix, requires auth |
| `PUT /Companies/:id` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has update function |
| `DELETE /Companies/:id` | `DELETE /api/v1/admin/companies/:id` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `POST /Projects` | `POST /api/v1/admin/projects` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `PUT /Projects/:id` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has update function |
| `DELETE /Projects/:id` | `DELETE /api/v1/admin/projects/:id` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `POST /Teams` | `POST /api/v1/admin/teams` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `PUT /Teams/:id` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has update function |
| `DELETE /Teams/:id` | `DELETE /api/v1/admin/teams/:id` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `POST /Agents` | `POST /api/v1/admin/agents` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |
| `PUT /Agents/:id` | ❌ **Not Exposed** | 🔴 **Missing** | Frontend has update function |
| `DELETE /Agents/:id` | `DELETE /api/v1/admin/agents/:id` | ⚠️ **Path Diff** | BFF uses `/admin/` prefix |

### Statistics Endpoints

| Frontend Needs | BFF Exposed | Status | Notes |
|----------------|-------------|--------|-------|
| Analytics/Statistics | `GET /api/v1/statistics` | ✅ **Exists** | BFF has statistics endpoint |
| Statistics Drillthrough | `GET /api/v1/statistics/drillthrough` | ✅ **Exists** | BFF has drillthrough endpoint |

---

## Critical Missing Endpoints

### 1. Calls List Endpoint
**Priority:** 🔴 **CRITICAL**
**Frontend Needs:** `GET /Calls?filters...`
**BFF Has:** Only `GET /api/v1/calls/:callId` (single call)
**Impact:** Frontend cannot list/filter calls without this
**Frontend Usage:** `useCalls()` hook calls `getCalls(filters)`
**Required Filters:**
- `callId`
- `transactionId`
- `companyId`
- `projectId`
- `agentName`
- `date_from`
- `date_to`
- `page`
- `page_size`

**BFF Implementation Needed:**
```typescript
GET /api/v1/calls?callId=...&companyId=...&page=1&page_size=20
```

### 2. Call Summary List Endpoint
**Priority:** 🟡 **MEDIUM**
**Frontend Needs:** `GET /CallSummary?filters...`
**BFF Has:** None
**Impact:** Frontend uses `getCallSummary()` for summary views
**Frontend Usage:** `useCallSummary()` hook
**Required Filters:** Same as calls list

**BFF Implementation Needed:**
```typescript
GET /api/v1/call-summaries?filters...
```

### 3. Profiles Endpoint
**Priority:** 🟡 **MEDIUM**
**Frontend Needs:** `GET /Profiles`
**BFF Has:** None
**Impact:** Frontend has API functions but endpoint not exposed
**Frontend Usage:** `getProfiles()`, `getProfileById()` exist in `src/api/profiles.ts`

**BFF Implementation Needed:**
```typescript
GET /api/v1/profiles
GET /api/v1/profiles/:id
```

### 4. Notifications Endpoint
**Priority:** 🟡 **MEDIUM**
**Frontend Needs:** `GET /Notifications`
**BFF Has:** None
**Impact:** Frontend has API functions but endpoint not exposed
**Frontend Usage:** `getNotifications()`, `getNotificationById()` exist in `src/api/notifications.ts`

**BFF Implementation Needed:**
```typescript
GET /api/v1/notifications
GET /api/v1/notifications/:id
```

### 5. Configurations Endpoint
**Priority:** 🟢 **LOW**
**Frontend Needs:** `GET /Configurations`
**BFF Has:** None
**Impact:** Frontend has API functions but endpoint not exposed
**Frontend Usage:** Unknown - API functions may exist but need verification

**BFF Implementation Needed:**
```typescript
GET /api/v1/configurations
GET /api/v1/configurations/:id
```

### 6. Update (PUT) Endpoints for CRUD
**Priority:** 🟡 **MEDIUM**
**Frontend Needs:** `PUT /Companies/:id`, `PUT /Projects/:id`, `PUT /Teams/:id`, `PUT /Agents/:id`
**BFF Has:** Only POST (create) and DELETE, no PUT (update)
**Impact:** Frontend has update functions but BFF doesn't support updates
**Frontend Usage:** `updateCompany()`, `updateProject()`, `updateTeam()`, `updateAgent()` exist

**BFF Implementation Needed:**
```typescript
PUT /api/v1/admin/companies/:id
PUT /api/v1/admin/projects/:id
PUT /api/v1/admin/teams/:id
PUT /api/v1/admin/agents/:id
```

---

## Format Mismatches

### Response Format Differences

#### Reference Data Endpoints

**Frontend Expects:**
```typescript
// Direct array
[
  { id: "1", name: "Company A" },
  { id: "2", name: "Company B" }
]
```

**BFF Provides:**
```typescript
// Wrapped format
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

**Impact:** All reference data hooks need to unwrap `response.data`
**Affected Hooks:**
- `useCompanies()`
- `useProjects()`
- `useTeams()`
- `useAgents()`
- `useUsers()` (if BFF wraps it)

#### Call Detail Endpoint

**Frontend Expects (from JSON Server):**
```typescript
// Simple call object
{
  id: "01234",
  transactionId: "txn-01234",
  callId: "01234",
  // ... flat structure
}
```

**BFF Provides:**
```typescript
// Aggregated and enriched structure
{
  id: "01234",
  transactionId: "txn-01234",
  callId: "01234",
  company: { id: "1", name: "Company A" },  // Enriched
  project: { id: "1", name: "Project BASE" }, // Enriched
  agent: { id: "1", name: "Sean Cox", email: "..." }, // Enriched
  summary: "...",  // From CallSummary
  scores: { ... }, // Calculated
  flags: [...],    // Calculated
  transcripts: { ... }, // From multiple sources
  sentiment: { ... }, // Calculated
  audioUrl: "...", // From .NET API
  qcFeedback: { ... } // From CallSummary
}
```

**Impact:** Frontend needs to adapt to enriched structure (actually beneficial, but requires changes)

---

## Path Format Differences

### Endpoint Path Conventions

**Frontend Uses:**
- Uppercase paths: `/Calls`, `/Companies`, `/Projects`
- No prefix: Direct paths
- Query parameters for filters

**BFF Uses:**
- Lowercase paths: `/calls`, `/companies`, `/projects`
- `/api/v1/` prefix: All endpoints prefixed
- Path parameters for IDs: `/calls/:callId` vs `/Calls/:id`
- Admin operations use `/admin/` sub-path

**Example Mismatches:**

| Frontend | BFF | Change Required |
|----------|-----|----------------|
| `GET /Calls?callId=xxx` | `GET /api/v1/calls?callId=xxx` | Path + case |
| `GET /Calls/:id` | `GET /api/v1/calls/:callId` | Path + param name |
| `GET /Companies` | `GET /api/v1/companies` | Path + case |
| `POST /Companies` | `POST /api/v1/admin/companies` | Path + admin prefix |
| `PUT /Companies/:id` | ❌ Missing | Need to add |

---

## Summary of Required Changes

### For Frontend to Use BFF

1. **Update Endpoint Constants** (`src/constants/api.ts`)
   - Change all paths to lowercase
   - Add `/api/v1/` prefix
   - Update parameter names (e.g., `:id` → `:callId`)

2. **Create Response Adapter Layer**
   - Unwrap `{ data, meta }` responses for reference data
   - Handle enriched call detail structure
   - Map BFF error format to frontend error format

3. **Update API Functions**
   - Modify all API functions to use new paths
   - Add unwrapping logic for wrapped responses
   - Update type definitions to match BFF responses

4. **Handle Missing Endpoints**
   - Either implement missing endpoints in BFF
   - Or create fallback to mock servers for missing endpoints
   - Or remove features that depend on missing endpoints

### For BFF to Support Frontend

1. **Add Missing Endpoints** (Priority Order)
   - 🔴 `GET /api/v1/calls` (list with filters) - CRITICAL
   - 🟡 `GET /api/v1/call-summaries` (list with filters)
   - 🟡 `GET /api/v1/profiles`
   - 🟡 `GET /api/v1/notifications`
   - 🟢 `GET /api/v1/configurations`
   - 🟡 `PUT /api/v1/admin/*` (update endpoints)

2. **Consider Response Format Options**
   - Option A: Keep wrapped format, frontend adapts
   - Option B: Add query param to return unwrapped format
   - Option C: Create separate "simple" endpoints

---

## Recommended Approach

### Phase 1: Critical Endpoints (Must Have)
1. Implement `GET /api/v1/calls` with filters
2. Frontend adapts to BFF response format
3. Test call listing functionality

### Phase 2: Reference Data (Easy Win)
1. Frontend adapts reference data endpoints
2. Unwrap `{ data, meta }` responses
3. Test all reference data features

### Phase 3: Call Details (High Value)
1. Replace mock data in `useCallDetail.ts`
2. Use BFF aggregated call endpoint
3. Adapt to enriched structure

### Phase 4: Missing Endpoints (Nice to Have)
1. Add call summaries list endpoint
2. Add profiles, notifications, configurations
3. Add update (PUT) endpoints

### Phase 5: Admin Operations
1. Update admin endpoints to match BFF paths
2. Handle authentication/authorization
3. Test CRUD operations

---

## Conclusion

**Integration Complexity:** 🟡 **MEDIUM-HIGH**

The BFF is well-architected but has significant gaps for frontend needs:
- Missing calls list endpoint (critical blocker)
- Response format differences require adapter layer
- Path format differences require updates
- Several endpoints not exposed

**Recommendation:** Complete frontend features first, then do planned migration with adapter layer to handle format differences.

---

_Generated as part of BFF Integration Readiness Assessment_




