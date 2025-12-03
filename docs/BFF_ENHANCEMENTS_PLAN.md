# BFF Enhancements Plan

**Date:** 2025-01-27
**Purpose:** Detailed plan for implementing missing BFF endpoints required for frontend integration

---

## Executive Summary

**Missing Endpoints Identified:** 6 critical + 4 nice-to-have
**Estimated Total Effort:** 8-12 hours
**Priority Order:** Calls list (critical) → Call summaries → Profiles/Notifications → Update endpoints

---

## Priority 1: Calls List Endpoint (CRITICAL)

### Requirement
**Endpoint:** `GET /api/v1/calls`
**Purpose:** List calls with filtering, pagination, and sorting
**Frontend Dependency:** `useCalls()` hook - **BLOCKING**

### Implementation Plan

#### 1.1 Create Calls List Service Function
**File:** `aqua-bff/src/services/calls.service.ts`

**Function Signature:**
```typescript
export async function getCallsList(filters?: CallListFilters): Promise<CallsListResponse>
```

**Filters to Support:**
- `callId?: string`
- `transactionId?: string`
- `companyId?: number | string`
- `projectId?: number | string`
- `agentName?: string`
- `date_from?: string` (ISO date)
- `date_to?: string` (ISO date)
- `page?: number` (default: 1)
- `page_size?: number` (default: 20, max: 100)
- `status?: 'queued' | 'processing' | 'done' | 'failed'`
- `flag?: 'Red' | 'Yellow' | 'Green'`

**Response Format:**
```typescript
interface CallsListResponse {
  data: CallListItem[];
  meta: {
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
  };
}

interface CallListItem {
  id: string;
  callId: string;
  transactionId: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  dateTime: string;
  duration: number;
  company: { id: string; name: string };
  project: { id: string; name: string };
  agent: { id: string; name: string; email?: string };
  scores: {
    aiScore: number;
    finalScore: number | null;
    isOverridden: boolean;
  };
  flag: {
    level: 'high' | 'medium' | 'low';
    color: 'Red' | 'Yellow' | 'Green';
  };
}
```

**Implementation Steps:**
1. Use `jsonServerClient.getCalls(filters)` to fetch from JSON Server
2. Apply pagination logic (slice array based on page/page_size)
3. Enrich with reference data (company, project, agent names)
4. Transform to `CallListItem` format
5. Calculate scores and flags from call data
6. Return paginated response with metadata

**Estimated Effort:** 2-3 hours

#### 1.2 Create Validation Schema
**File:** `aqua-bff/src/schemas/calls.schema.ts`

```typescript
export const callsListQuerySchema = z.object({
  callId: z.string().optional(),
  transactionId: z.string().optional(),
  companyId: z.union([z.string(), z.number()]).optional(),
  projectId: z.union([z.string(), z.number()]).optional(),
  agentName: z.string().optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  page_size: z.string().regex(/^\d+$/).transform(Number).optional().default('20'),
  status: z.enum(['queued', 'processing', 'done', 'failed']).optional(),
  flag: z.enum(['Red', 'Yellow', 'Green']).optional(),
});
```

**Estimated Effort:** 30 minutes

#### 1.3 Create Route
**File:** `aqua-bff/src/routes/calls.routes.ts`

```typescript
router.get(
  '/api/v1/calls',
  validateRequest({ query: callsListQuerySchema }),
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filters = req.query as unknown as CallListFilters;
      const result = await callsService.getCallsList(filters);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);
```

**Estimated Effort:** 30 minutes

#### 1.4 Add Types
**File:** `aqua-bff/src/types/calls.types.ts`

Add `CallListFilters` and `CallsListResponse` types.

**Estimated Effort:** 15 minutes

**Total for Priority 1:** ~3-4 hours

---

## Priority 2: Call Summaries List Endpoint

### Requirement
**Endpoint:** `GET /api/v1/call-summaries`
**Purpose:** List call summaries with filtering
**Frontend Dependency:** `useCallSummary()` hook - **MEDIUM PRIORITY**

### Implementation Plan

#### 2.1 Create Call Summaries List Service Function
**File:** `aqua-bff/src/services/calls.service.ts`

**Function Signature:**
```typescript
export async function getCallSummariesList(filters?: CallSummaryListFilters): Promise<CallSummariesListResponse>
```

**Implementation:**
- Similar to calls list but uses `jsonServerClient.getCallSummary(filters)`
- Transform to consistent format
- Support same filters as calls list
- Add pagination

**Estimated Effort:** 1-2 hours

#### 2.2 Create Schema and Route
Similar pattern to calls list endpoint.

**Estimated Effort:** 1 hour

**Total for Priority 2:** ~2-3 hours

---

## Priority 3: Profiles Endpoint

### Requirement
**Endpoint:** `GET /api/v1/profiles` and `GET /api/v1/profiles/:id`
**Purpose:** Get user profiles
**Frontend Dependency:** `getProfiles()`, `getProfileById()` - **MEDIUM PRIORITY**

### Implementation Plan

#### 3.1 Create Profiles Service
**File:** `aqua-bff/src/services/profiles.service.ts` (new file)

**Functions:**
```typescript
export async function getProfiles(): Promise<ReferenceResponse<Profile[]>>
export async function getProfileById(id: string): Promise<Profile>
```

**Implementation:**
- Use `jsonServerClient.getProfiles()` and `jsonServerClient.getProfileById()`
- Follow same pattern as reference service
- Add caching (5-minute TTL like other reference data)

**Estimated Effort:** 1 hour

#### 3.2 Create Routes
**File:** `aqua-bff/src/routes/profiles.routes.ts` (new file)

```typescript
router.get('/api/v1/profiles', ...)
router.get('/api/v1/profiles/:id', ...)
```

**Estimated Effort:** 30 minutes

**Total for Priority 3:** ~1.5 hours

---

## Priority 4: Notifications Endpoint

### Requirement
**Endpoint:** `GET /api/v1/notifications` and `GET /api/v1/notifications/:id`
**Purpose:** Get notifications
**Frontend Dependency:** `getNotifications()`, `getNotificationById()` - **MEDIUM PRIORITY**

### Implementation Plan

Same pattern as Profiles endpoint.

**Estimated Effort:** ~1.5 hours

---

## Priority 5: Configurations Endpoint

### Requirement
**Endpoint:** `GET /api/v1/configurations` and `GET /api/v1/configurations/:id`
**Purpose:** Get system configurations
**Frontend Dependency:** Unknown - **LOW PRIORITY**

### Implementation Plan

Same pattern as Profiles endpoint.

**Estimated Effort:** ~1.5 hours

---

## Priority 6: Update (PUT) Endpoints for Admin Operations

### Requirement
**Endpoints:**
- `PUT /api/v1/admin/companies/:id`
- `PUT /api/v1/admin/projects/:id`
- `PUT /api/v1/admin/teams/:id`
- `PUT /api/v1/admin/agents/:id`

**Purpose:** Update existing entities
**Frontend Dependency:** `updateCompany()`, `updateProject()`, `updateTeam()`, `updateAgent()` - **MEDIUM PRIORITY**

### Implementation Plan

#### 6.1 Update Admin Service
**File:** `aqua-bff/src/services/admin.service.ts`

**Functions to Add:**
```typescript
export async function updateCompany(id: string, data: UpdateCompanyInput): Promise<Company>
export async function updateProject(id: string, data: UpdateProjectInput): Promise<Project>
export async function updateTeam(id: string, data: UpdateTeamInput): Promise<Team>
export async function updateAgent(id: string, data: UpdateAgentInput): Promise<Agent>
```

**Implementation:**
- Use JSON Server PATCH/PUT operations
- Validate input with Zod schemas
- Return updated entity
- Handle errors (404, validation, etc.)

**Estimated Effort:** 2 hours

#### 6.2 Create Update Schemas
**File:** `aqua-bff/src/schemas/admin.schema.ts`

Add update schemas (partial of create schemas).

**Estimated Effort:** 30 minutes

#### 6.3 Add Routes
**File:** `aqua-bff/src/routes/admin.routes.ts`

Add PUT routes for each entity type.

**Estimated Effort:** 1 hour

**Total for Priority 6:** ~3.5 hours

---

## Implementation Order & Timeline

### Phase 1: Critical (Must Have)
1. ✅ Calls List Endpoint (Priority 1) - **3-4 hours**
   - Blocks frontend call listing functionality
   - Highest impact

**Timeline:** Day 1

### Phase 2: High Value (Should Have)
2. ✅ Call Summaries List (Priority 2) - **2-3 hours**
3. ✅ Update Endpoints (Priority 6) - **3.5 hours**

**Timeline:** Day 2

### Phase 3: Nice to Have (Can Wait)
4. ✅ Profiles Endpoint (Priority 3) - **1.5 hours**
5. ✅ Notifications Endpoint (Priority 4) - **1.5 hours**
6. ✅ Configurations Endpoint (Priority 5) - **1.5 hours**

**Timeline:** Day 3 (if time permits)

---

## Technical Considerations

### Response Format Consistency

**Decision:** Keep wrapped format `{ data, meta }` for consistency
- All BFF endpoints use this format
- Frontend will need adapter layer anyway
- Consistent API design

### Pagination Strategy

**Decision:** Client-side pagination for now
- JSON Server returns all results
- BFF slices array based on page/page_size
- Future: Move to server-side if performance issues

### Caching Strategy

**Decision:** Apply caching to new endpoints
- Reference data (profiles, notifications, configurations): 5-minute TTL
- Calls list: No caching (dynamic data)
- Call summaries list: No caching (dynamic data)

### Error Handling

**Pattern:** Use existing error handling middleware
- `NotFoundError` for 404s
- `ValidationError` for 400s
- `UpstreamError` for 500s from downstream services

### Testing Strategy

**For Each Endpoint:**
1. Unit tests for service functions
2. Integration tests for routes
3. Test with Postman collection
4. Verify response format matches spec

---

## Files to Create/Modify

### New Files
- `aqua-bff/src/services/profiles.service.ts`
- `aqua-bff/src/routes/profiles.routes.ts`
- `aqua-bff/src/services/notifications.service.ts` (optional, can combine with profiles)
- `aqua-bff/src/routes/notifications.routes.ts` (optional)

### Files to Modify
- `aqua-bff/src/services/calls.service.ts` - Add `getCallsList()` and `getCallSummariesList()`
- `aqua-bff/src/routes/calls.routes.ts` - Add list endpoints
- `aqua-bff/src/schemas/calls.schema.ts` - Add list query schemas
- `aqua-bff/src/types/calls.types.ts` - Add list types
- `aqua-bff/src/services/admin.service.ts` - Add update functions
- `aqua-bff/src/routes/admin.routes.ts` - Add PUT routes
- `aqua-bff/src/schemas/admin.schema.ts` - Add update schemas
- `aqua-bff/src/app.ts` - Register new routes (if new route files)

---

## Success Criteria

### Calls List Endpoint
- ✅ Returns paginated list of calls
- ✅ Supports all required filters
- ✅ Enriches with reference data (company, project, agent names)
- ✅ Calculates scores and flags
- ✅ Returns consistent `{ data, meta }` format
- ✅ Handles errors gracefully

### Call Summaries List Endpoint
- ✅ Returns paginated list of call summaries
- ✅ Supports filtering
- ✅ Consistent format

### Profiles/Notifications/Configurations
- ✅ Returns data in wrapped format
- ✅ Supports caching
- ✅ Handles errors

### Update Endpoints
- ✅ Updates entities successfully
- ✅ Validates input
- ✅ Returns updated entity
- ✅ Handles errors (404, validation, etc.)

---

## Risks & Mitigations

### Risk 1: Performance with Large Datasets
**Mitigation:**
- Implement pagination limits (max page_size: 100)
- Consider server-side pagination if needed
- Add performance monitoring

### Risk 2: Response Format Mismatch
**Mitigation:**
- Document response format clearly
- Create TypeScript types
- Test with Postman collection
- Frontend adapter layer handles differences

### Risk 3: Missing Filters
**Mitigation:**
- Review frontend filter requirements
- Start with most common filters
- Add additional filters as needed

---

## Next Steps

1. ✅ Complete this plan (DONE)
2. ⏭️ Review with team
3. ⏭️ Start implementation with Priority 1 (Calls List)
4. ⏭️ Test each endpoint as implemented
5. ⏭️ Update Postman collection
6. ⏭️ Document in API spec

---

_Generated as part of BFF Integration Readiness Assessment_




