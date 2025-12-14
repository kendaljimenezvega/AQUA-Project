# RBAC & SuperAdmin Bootstrap - Concept Document

> [!note] Design Artifact
> This document describes the conceptual RBAC model and bootstrap flow for post-hackathon implementation. The MVP currently uses a role picker (no real authentication). This document serves as a design artifact for future development.

## Overview

This document provides:
1. **Roles and Permissions Diagram/Mock** - Visual representation of role hierarchy and permission matrix
2. **Bootstrap Flow** - "First user becomes SuperAdmin" flow for initial system setup
3. **Migration Note** - Considerations for migrating from role picker to full RBAC

---

## 1. Roles and Permissions

### Role Hierarchy

```mermaid
graph TD
    SuperAdmin["Super Admin<br/>(id: 2)"]
    EntityAdmin["Entity Administrator<br/>(id: 1)"]
    QC["Quality Control Analyst<br/>(id: 6)"]
    Supervisor["Customer Support Supervisor<br/>(id: 4)"]
    CSA["Customer Support Agent<br/>(id: 5)"]
    Viewer["Client side Stakeholder<br/>(id: 3)"]

    SuperAdmin -->|"Manages"| EntityAdmin
    SuperAdmin -->|"Manages"| QC
    SuperAdmin -->|"Manages"| Supervisor
    SuperAdmin -->|"Manages"| CSA
    SuperAdmin -->|"Manages"| Viewer

    EntityAdmin -->|"Manages"| QC
    EntityAdmin -->|"Manages"| Supervisor
    EntityAdmin -->|"Manages"| CSA
    EntityAdmin -->|"Manages"| Viewer
```

### Permission Matrix

| Permission | Super Admin | Entity Admin | QC | Supervisor | CSA | Viewer |
|------------|-------------|--------------|----|-----------|-----|--------|
| **teams** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **companies** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **projects** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **roles** | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **users** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **scorecard** | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| **upload** | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| **reviewcalls** | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **coachingcalls** | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| **monitor** | ✅ | ✅ | ⚠️ Limited | ✅ | ❌ | ✅ |
| **reports** | ✅ | ✅ | ⚠️ Limited | ✅ | ❌ | ✅ |
| **exportinfo** | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |

**Legend:**
- ✅ Full access
- ⚠️ Limited access (specific features only)
- ❌ No access

### Role Descriptions

#### Super Admin (id: 2)
- **Permissions:** `teams`, `companies`, `projects`, `roles`
- **Capabilities:**
  - Platform-wide administration
  - Manage organizational structure (teams, companies, projects)
  - Manage roles and permissions
  - Full system access
- **Scope:** Platform-level (multi-tenant)

#### Entity Administrator (id: 1)
- **Permissions:** `users`, `scorecard`
- **Capabilities:**
  - Tenant-level administration
  - Manage users within tenant
  - Manage scorecards
  - View organizational structure (read-only)
- **Scope:** Tenant-level (single organization)

#### Quality Control Analyst (id: 6)
- **Permissions:** `upload`, `reviewcalls`, `score`, `notes`
- **Capabilities:**
  - Upload audio files for analysis
  - Review all calls
  - Override AI scores
  - Add manual feedback and notes
  - Limited analytics access
- **Scope:** All calls within tenant

#### Customer Support Supervisor (id: 4)
- **Permissions:** `monitor`, `reports`, `exportinfo`
- **Capabilities:**
  - Monitor performance metrics
  - Access full analytics and reports
  - Export data for reporting
  - Review all calls (read-only)
  - Use QC feedback for coaching
- **Scope:** All calls within tenant

#### Customer Support Agent (id: 5)
- **Permissions:** `reviewcalls`, `coachingcalls`
- **Capabilities:**
  - Review own calls only (self-scoped)
  - View QC feedback for coaching
  - No write permissions
- **Scope:** Own calls only

#### Client side Stakeholder (id: 3)
- **Permissions:** `monitor`, `reports`
- **Capabilities:**
  - View aggregate statistics and charts
  - Monitor high-level performance trends
  - No access to individual calls or PII
- **Scope:** Charts and aggregates only (privacy-protected)

---

## 2. Bootstrap Flow: First User Becomes SuperAdmin

### Conceptual Flow

```mermaid
flowchart TD
    Start([System Initialization])
    CheckUsers{Users Exist?}
    FirstUser[First User Registration]
    AutoAssign[Auto-Assign SuperAdmin Role]
    CreateSession[Create Authenticated Session]
    SystemReady([System Ready])
    SubsequentUser[Subsequent User Registration]
    RoleAssignment[Assign Role Based on<br/>Invitation/Default]
    CreateUserSession[Create User Session]

    Start --> CheckUsers
    CheckUsers -->|No| FirstUser
    CheckUsers -->|Yes| SubsequentUser

    FirstUser --> AutoAssign
    AutoAssign --> CreateSession
    CreateSession --> SystemReady

    SubsequentUser --> RoleAssignment
    RoleAssignment --> CreateUserSession
    CreateUserSession --> SystemReady

    style FirstUser fill:#e1f5ff
    style AutoAssign fill:#fff4e1
    style SystemReady fill:#e8f5e9
```

### Bootstrap Steps

1. **System Initialization**
   - Fresh system deployment
   - No users exist in database
   - Role definitions loaded from seed data

2. **First User Registration**
   - First user attempts to register/login
   - System detects: `SELECT COUNT(*) FROM users = 0`
   - Registration proceeds normally

3. **Automatic SuperAdmin Assignment**
   - System automatically assigns SuperAdmin role (id: 2)
   - No manual intervention required
   - User receives full platform permissions

4. **Session Creation**
   - Authenticated session created
   - JWT token issued with SuperAdmin claims
   - User redirected to admin dashboard

5. **Subsequent Users**
   - All subsequent users follow normal registration flow
   - Roles assigned based on:
     - Invitation from SuperAdmin/Entity Admin
     - Default role for tenant
     - Manual assignment by admin

### Implementation Considerations

**Database Schema:**
```sql
-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  role_id INTEGER REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT NOW(),
  -- ... other fields
);

-- Bootstrap check
SELECT COUNT(*) FROM users;
-- If 0, assign SuperAdmin role to first user
```

**Application Logic:**
```typescript
async function registerUser(userData: RegisterUserInput) {
  const userCount = await db.users.count();

  if (userCount === 0) {
    // First user becomes SuperAdmin
    return await createUser({
      ...userData,
      roleId: 2, // SuperAdmin
      isSuperAdmin: true
    });
  }

  // Subsequent users get default role or assigned role
  return await createUser({
    ...userData,
    roleId: userData.roleId || DEFAULT_ROLE_ID
  });
}
```

---

## 3. Migration Note: Role Picker to RBAC

### Current State (MVP)

**Implementation:**
- **Role Picker**: Users manually select roles at application entry
- **No Authentication**: No real user accounts or sessions
- **Header Injection**: Role information sent via `x-role-name` header
- **Route Protection**: Admin routes protected with `ProtectedAdminRoute` component
- **UI Visibility**: Features hidden based on selected profile

**Key Files:**
- `src/features/intro/constants/profiles.ts` - Profile definitions
- `src/lib/profile-mapping.ts` - Profile to role ID mapping
- `src/lib/access-control.ts` - Permission checks
- `src/components/routing/ProtectedAdminRoute.tsx` - Route protection
- `docs/ARCHITECTURE.md` (lines 513-519) - Current RBAC section

**Limitations:**
- No persistent user identity
- No session management
- No audit trail
- Role selection can be changed at any time
- No multi-tenant isolation

### Target State (Post-Hackathon)

**Implementation:**
- **Authentication**: Real user accounts with email/password or SSO
- **Session Management**: JWT tokens or session cookies
- **RBAC**: Role-based permissions enforced at API level
- **Multi-Tenant**: Tenant isolation with proper data scoping
- **Audit Trail**: User actions logged with user identity

### Migration Considerations

#### 1. Preserve Role Structure

**Action:** Keep existing role IDs and permission structure
- Current roles (1-6) remain unchanged
- Permission strings remain consistent
- Role names remain the same

**Rationale:** Minimizes breaking changes, allows gradual migration

#### 2. User Account Creation

**Action:** Create user accounts for existing demo users
- Map current profile selections to user accounts
- Assign appropriate roles based on current usage
- Generate default credentials or password reset flow

**Migration Script:**
```typescript
// Pseudo-code for migration
const profileToRoleMap = {
  'qc': 6,
  'csa': 5,
  'supervisor': 4,
  'viewer': 3,
  'tenant-admin': 1
};

async function migrateUsers() {
  // Create user accounts from current profile selections
  // Store in localStorage or session storage
  const currentProfiles = getStoredProfiles();

  for (const profile of currentProfiles) {
    await createUser({
      email: generateEmail(profile),
      roleId: profileToRoleMap[profile.id],
      tenantId: getDefaultTenant()
    });
  }
}
```

#### 3. Header Injection to Session-Based Auth

**Current:**
```typescript
// Frontend sends role in header
headers: {
  'x-role-name': 'Quality Control'
}
```

**Target:**
```typescript
// Frontend sends authentication token
headers: {
  'Authorization': 'Bearer <jwt-token>'
}

// Backend extracts role from token
const decoded = jwt.verify(token);
const role = decoded.role;
```

**Migration Steps:**
1. Implement JWT token generation on login
2. Update frontend to send `Authorization` header instead of `x-role-name`
3. Update BFF to extract role from token
4. Remove `x-role-name` header handling
5. Add token refresh mechanism

#### 4. Route Protection Evolution

**Current:**
```typescript
// Component-level protection
<ProtectedAdminRoute>
  <AdminPage />
</ProtectedAdminRoute>
```

**Target:**
```typescript
// Route-level protection with middleware
router.get('/admin/*', authenticate, authorize(['SuperAdmin', 'EntityAdmin']), handler);
```

**Migration Steps:**
1. Move protection logic from components to route middleware
2. Implement `authenticate` middleware (verify JWT)
3. Implement `authorize` middleware (check permissions)
4. Update frontend routes to handle 401/403 responses
5. Remove `ProtectedAdminRoute` component

#### 5. Permission Checks

**Current:**
```typescript
// Frontend permission checks
if (canManageEntities()) {
  // Show admin UI
}
```

**Target:**
```typescript
// Backend-enforced permissions
// Frontend checks are for UI only, backend validates
if (user.hasPermission('teams')) {
  // Show admin UI
}
// Backend API validates permission on request
```

**Migration Steps:**
1. Move permission logic to backend
2. Frontend checks become UI-only (UX optimization)
3. Backend validates all permissions on API requests
4. Return 403 Forbidden for unauthorized actions

#### 6. Multi-Tenant Isolation

**Current:**
- No tenant isolation
- All data visible to all users (filtered by role picker)

**Target:**
- Tenant-based data isolation
- Users belong to tenants
- Data scoped by tenant

**Migration Steps:**
1. Add `tenantId` to user accounts
2. Add `tenantId` to all data entities (calls, agents, teams, etc.)
3. Update queries to filter by `tenantId`
4. Implement tenant context in API requests
5. Add tenant switching for SuperAdmin (if needed)

### Migration Timeline (Suggested)

**Phase 1: Foundation (Week 1-2)**
- Implement authentication endpoints
- Create user account system
- Add JWT token generation

**Phase 2: Session Management (Week 3)**
- Replace header injection with JWT tokens
- Update frontend to use tokens
- Implement token refresh

**Phase 3: RBAC Enforcement (Week 4)**
- Move permission checks to backend
- Implement route middleware
- Update frontend to handle 401/403

**Phase 4: Multi-Tenant (Week 5-6)**
- Add tenant isolation
- Update data models
- Test tenant boundaries

**Phase 5: Cleanup (Week 7)**
- Remove role picker code
- Remove `x-role-name` header handling
- Update documentation

### Backward Compatibility

During migration, maintain backward compatibility:
- Support both `x-role-name` header and JWT token
- Gradually migrate users to new system
- Keep role picker as fallback during transition
- Monitor usage and migrate in phases

---

## References

- **Current Implementation:** `docs/ARCHITECTURE.md` (lines 513-519)
- **Role Definitions:** `json-server/db.json` (Roles section)
- **Profile Mapping:** `src/lib/profile-mapping.ts`
- **Access Control:** `src/lib/access-control.ts`
- **Route Protection:** `src/components/routing/ProtectedAdminRoute.tsx`
- **PRD Reference:** US34 - RBAC & SuperAdmin bootstrap (concept only)

---

**Document Status:** Concept Only - Design Artifact
**Last Updated:** December 2025
**Next Review:** Before implementing RBAC migration







