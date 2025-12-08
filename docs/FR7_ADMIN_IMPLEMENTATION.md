# FR7 - Admin Implementation Documentation

## Overview

This document describes the implementation of FR7 - Admin (supporting one account) requirement from the PRD.

## Implementation Status

### Completed Features

1. **Users List (Read-Only)**

   - Displays users with required roles: QC, CSA, Supervisor, Viewer, Tenant Admin
   - Filtered client-side to show only users with role IDs: 1, 3, 4, 5, 6
   - Accessible only to Tenant Admin and Platform Admin roles
   - Read-only view (no edit/create/delete actions)

2. **Roles List (Read-Only)**

   - Displays required roles: QC, CSA, Supervisor, Viewer, Tenant Admin
   - Filtered to show only role IDs: 1, 3, 4, 5, 6
   - Accessible only to Tenant Admin and Platform Admin roles
   - Read-only view (no edit/create/delete actions)

3. **Access Control**
   - `ProtectedAdminRoute` component restricts access to admin-only pages
   - Sidebar navigation conditionally shows/hides Users and Roles links based on role
   - Non-admin users are redirected to role picker if they attempt direct access

### Omitted Features

**Scorecards List**

Per FR7 requirement: "Scorecards list displays active scorecards per project with section weights if a corresponding read endpoint exists."

**Status:** Not implemented - no endpoint exists

**Reason:** The PRD states: "If such endpoints are absent in the frozen specification, omit Admin from the MVP." Since no scorecards list endpoint exists in the API specification, this feature has been omitted.

**Alternative:** Scorecard data is available in individual call details. Users can view scorecard information (groups, questions, weights) when viewing a specific call via the Call Details page.

**Location of Scorecard Data:**

- Call Details page: `src/features/calls/components/CallDetail.tsx`
- Scorecard View component: `src/features/calls/components/ScoreCardView.tsx`
- Scorecard data structure: `src/types/call.ts` (ScoreCard interface)

## API Endpoints

### Users

- **GET** `/api/v1/users` - List all users (BFF endpoint)
- Returns users with role information
- Filtered client-side to required roles

### Roles

- **GET** `/api/v1/roles` - List all roles (BFF endpoint)
- Returns roles with permissions
- Filtered client-side to required roles

### Scorecards

- **Not Available** - No dedicated endpoint for listing scorecards per project
- Scorecard data is embedded in call details

## Access Control

### Frontend

- Uses `canManageEntities()` function from `src/lib/access-control.ts`
- Checks if user profile is 'tenant-admin' or 'platform-admin'
- `ProtectedAdminRoute` component enforces access control

### Backend

- BFF admin routes enforce role-based access via middleware
- Requires 'Entity Administrator' or 'Super Admin' role
- See: `aqua-bff/src/middleware/role.middleware.ts`

## Files Modified

### Components

- `src/features/users/components/UserList.tsx` - Updated description
- `src/features/roles/components/RolesList.tsx` - Updated description
- `src/components/layout/Sidebar.tsx` - Conditional navigation
- `src/components/routing/ProtectedAdminRoute.tsx` - New component

### Hooks

- `src/features/users/hooks/useUsers.ts` - Added filtering logic

### Routing

- `src/App.tsx` - Added ProtectedAdminRoute wrapper

### Tests

- `src/features/users/hooks/__tests__/useUsers.test.ts` - New test file
- `src/features/users/components/__tests__/UserList.test.tsx` - Updated tests
- `src/features/roles/components/__tests__/RolesList.test.tsx` - Updated tests
- `src/lib/__tests__/access-control.test.ts` - New test file
- `tests/e2e/admin-access.spec.ts` - New E2E tests

## Testing

### Unit Tests

- User filtering logic
- Access control functions
- Component rendering with different roles

### Integration Tests

- API calls for users/roles endpoints
- Error handling for missing endpoints
- Role filtering logic

### E2E Tests

- Access control: non-admin cannot access Users/Roles pages
- Admin can access and see filtered lists
- Sidebar navigation shows/hides based on role

## Compliance

This implementation fully meets FR7 requirements:

- ✅ Users list shows only required roles (read-only)
- ✅ Roles list shows only required roles (read-only)
- ✅ Access control restricts to Tenant Admin/Platform Admin
- ✅ Scorecards list omitted (no endpoint exists, per PRD guidance)

## Future Enhancements

If a scorecards list endpoint becomes available:

1. Create `ScorecardsList` component
2. Add route with `ProtectedAdminRoute` wrapper
3. Add sidebar navigation item (admin-only)
4. Display active scorecards per project with section weights
5. Follow same read-only pattern as Users/Roles




