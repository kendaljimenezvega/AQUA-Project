# FR7 - Manual Testing Guide

This guide provides step-by-step instructions to manually verify that FR7 (Admin - Users and Roles) is fully implemented and meets all requirements.

## Prerequisites

1. **Start the application:**

   ```bash
   npm run dev
   ```

2. **Ensure BFF and JSON Server are running:**

   - BFF should be running on port 3002
   - JSON Server should be running (if using mock data)

3. **Open the application in your browser:**
   - Navigate to `http://localhost:5173` (or the port shown in terminal)

---

## Test 1: Access Control - Tenant Admin Can Access Users/Roles

### Steps:

1. **Open the application** - You should see the role picker screen
2. **Select "Tenant Admin"** role
3. **Verify navigation:**

   - You should be redirected to `/agents` (default route for Tenant Admin)
   - Sidebar should be visible

4. **Check Sidebar Navigation:**

   - ✅ **PASS:** Sidebar should show "Users" link
   - ✅ **PASS:** Sidebar should show "Roles" link
   - ✅ **PASS:** Both links should be visible and clickable

5. **Test Users Page Access:**

   - Click on "Users" in the sidebar
   - ✅ **PASS:** Should navigate to `/users`
   - ✅ **PASS:** Page should load without redirecting
   - ✅ **PASS:** Should see "Users" heading

6. **Test Roles Page Access:**
   - Click on "Roles" in the sidebar
   - ✅ **PASS:** Should navigate to `/roles`
   - ✅ **PASS:** Page should load without redirecting
   - ✅ **PASS:** Should see "Roles" heading

### Expected Result:

✅ Tenant Admin can access both Users and Roles pages without being redirected.

---

## Test 2: Access Control - Non-Admin Roles Cannot Access

### Test 2a: QC Role Cannot Access

**Steps:**

1. **Refresh the page** or navigate to `/` (role picker)
2. **Select "Quality Control"** role
3. **Verify navigation:**

   - Should be redirected to `/calls` (default route for QC)
   - Sidebar should be visible

4. **Check Sidebar Navigation:**

   - ✅ **PASS:** Sidebar should NOT show "Users" link
   - ✅ **PASS:** Sidebar should NOT show "Roles" link
   - ✅ **PASS:** Only standard navigation items visible (Calls, Agents, Companies, Projects, Teams)

5. **Try Direct Access to Users:**

   - Manually type in address bar: `http://localhost:5173/users`
   - Press Enter
   - ✅ **PASS:** Should redirect to `/` (role picker)
   - ✅ **PASS:** Should see "Select your role" message

6. **Try Direct Access to Roles:**
   - Manually type in address bar: `http://localhost:5173/roles`
   - Press Enter
   - ✅ **PASS:** Should redirect to `/` (role picker)
   - ✅ **PASS:** Should see "Select your role" message

### Test 2b: CSA Role Cannot Access

**Steps:**

1. **Select "Customer Support Agent"** role
2. **Repeat steps 3-6 from Test 2a**
3. ✅ **PASS:** Same behavior - no access to Users/Roles

### Test 2c: Supervisor Role Cannot Access

**Steps:**

1. **Select "Supervisor"** role
2. **Repeat steps 3-6 from Test 2a**
3. ✅ **PASS:** Same behavior - no access to Users/Roles

### Test 2d: Viewer Role Cannot Access

**Steps:**

1. **Select "Viewer"** role
2. **Repeat steps 3-6 from Test 2a**
3. ✅ **PASS:** Same behavior - no access to Users/Roles

### Expected Result:

✅ Non-admin roles cannot access Users/Roles pages and are redirected to role picker.

---

## Test 3: Users List - Filtering to Required Roles

**Prerequisites:** Must be logged in as Tenant Admin

**Steps:**

1. **Navigate to Users page** (`/users`)
2. **Wait for page to load** (check for loading spinner to disappear)
3. **Verify Page Description:**

   - ✅ **PASS:** Should see heading "Users"
   - ✅ **PASS:** Should see description: "View users with roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"

4. **Check Users Table:**

   - ✅ **PASS:** Table should display with columns: ID, Name, Last Name, Role
   - ✅ **PASS:** Table should show users

5. **Verify Role Filtering:**

   - Look at the "Role" column in the table
   - ✅ **PASS:** Should only see these role names:
     - "Entity Administrator" (Tenant Admin)
     - "Client side Stakeholder" (Viewer)
     - "Customer Support Supervisor" (Supervisor)
     - "Customer Support Agent" (CSA)
     - "Quality Control Analyst" (QC)
   - ✅ **PASS:** Should NOT see "Super Admin" role
   - ✅ **PASS:** Should NOT see any users with role ID 2 (Super Admin)

6. **Verify Role Names (Not IDs):**
   - ✅ **PASS:** Role column shows role names (e.g., "Quality Control Analyst")
   - ✅ **PASS:** Role column does NOT show role IDs (e.g., "6")

### Expected Result:

✅ Users list shows only users with required roles (1, 3, 4, 5, 6), filtered correctly.

---

## Test 4: Roles List - Filtering to Required Roles

**Prerequisites:** Must be logged in as Tenant Admin

**Steps:**

1. **Navigate to Roles page** (`/roles`)
2. **Wait for page to load** (check for loading spinner to disappear)
3. **Verify Page Description:**

   - ✅ **PASS:** Should see heading "Roles"
   - ✅ **PASS:** Should see description: "View available roles: QC, CSA, Supervisor, Viewer, Tenant Admin (read-only)"

4. **Check Roles Table:**

   - ✅ **PASS:** Table should display with columns: ID, Name, Permissions
   - ✅ **PASS:** Table should show roles

5. **Verify Role Filtering:**

   - Look at the roles in the table
   - ✅ **PASS:** Should see exactly 5 roles:
     - ID "1" - "Entity Administrator" (Tenant Admin)
     - ID "3" - "Client side Stakeholder" (Viewer)
     - ID "4" - "Customer Support Supervisor" (Supervisor)
     - ID "5" - "Customer Support Agent" (CSA)
     - ID "6" - "Quality Control Analyst" (QC)
   - ✅ **PASS:** Should NOT see role ID "2" (Super Admin)
   - ✅ **PASS:** Should NOT see any other roles

6. **Verify Permissions Display:**
   - ✅ **PASS:** Each role should show permissions as badges
   - ✅ **PASS:** Permissions are displayed correctly

### Expected Result:

✅ Roles list shows only required roles (1, 3, 4, 5, 6), filtered correctly.

---

## Test 5: Read-Only State Verification

### Test 5a: Users Page Read-Only

**Steps:**

1. **Navigate to Users page** (`/users`) as Tenant Admin
2. **Look for action buttons:**
   - ✅ **PASS:** Should NOT see "Create User" button
   - ✅ **PASS:** Should NOT see "Edit" buttons on table rows
   - ✅ **PASS:** Should NOT see "Delete" buttons on table rows
   - ✅ **PASS:** Should NOT see any form inputs for editing
3. **Verify table is display-only:**
   - ✅ **PASS:** Table rows are not clickable for editing
   - ✅ **PASS:** Table is read-only (no inline editing)

### Test 5b: Roles Page Read-Only

**Steps:**

1. **Navigate to Roles page** (`/roles`) as Tenant Admin
2. **Look for action buttons:**
   - ✅ **PASS:** Should NOT see "Create Role" button
   - ✅ **PASS:** Should NOT see "Edit" buttons on table rows
   - ✅ **PASS:** Should NOT see "Delete" buttons on table rows
   - ✅ **PASS:** Should NOT see any form inputs for editing
3. **Verify table is display-only:**
   - ✅ **PASS:** Table rows are not clickable for editing
   - ✅ **PASS:** Table is read-only (no inline editing)

### Expected Result:

✅ Both Users and Roles pages are read-only with no write actions available.

---

## Test 6: Error Handling

### Test 6a: Users Page Error Handling

**Steps:**

1. **Stop the BFF server** (simulate API failure)
2. **Navigate to Users page** as Tenant Admin
3. **Verify error handling:**
   - ✅ **PASS:** Should show error message (not crash)
   - ✅ **PASS:** Error message should be readable
   - ✅ **PASS:** Page should remain accessible

### Test 6b: Roles Page Error Handling

**Steps:**

1. **Keep BFF stopped** (or restart if needed)
2. **Navigate to Roles page** as Tenant Admin
3. **Verify error handling:**
   - ✅ **PASS:** Should show error message (not crash)
   - ✅ **PASS:** Error message should be readable
   - ✅ **PASS:** Page should remain accessible

### Expected Result:

✅ Both pages handle errors gracefully without crashing.

---

## Test 7: Empty State Handling

**Note:** This test may require modifying the API response or using a test environment.

**Steps:**

1. **Navigate to Users page** as Tenant Admin
2. **If no users are returned:**

   - ✅ **PASS:** Should show "No users found" empty state
   - ✅ **PASS:** Empty state should be user-friendly

3. **Navigate to Roles page** as Tenant Admin
4. **If no roles are returned:**
   - ✅ **PASS:** Should show "No roles found" empty state
   - ✅ **PASS:** Empty state should be user-friendly

### Expected Result:

✅ Both pages handle empty states gracefully.

---

## Test 8: Browser Console Verification

**Steps:**

1. **Open browser Developer Tools** (F12)
2. **Go to Console tab**
3. **Navigate to Users page** as Tenant Admin
4. **Check console:**

   - ✅ **PASS:** Should see API request logs (if logging is enabled)
   - ✅ **PASS:** Should NOT see any errors related to access control
   - ✅ **PASS:** Should NOT see any TypeScript/React errors

5. **Navigate to Roles page**
6. **Check console:**
   - ✅ **PASS:** Should see API request logs (if logging is enabled)
   - ✅ **PASS:** Should NOT see any errors related to access control
   - ✅ **PASS:** Should NOT see any TypeScript/React errors

### Expected Result:

✅ No console errors related to FR7 implementation.

---

## Test 9: Network Tab Verification

**Steps:**

1. **Open browser Developer Tools** (F12)
2. **Go to Network tab**
3. **Navigate to Users page** as Tenant Admin
4. **Check network requests:**

   - ✅ **PASS:** Should see request to `/api/v1/users`
   - ✅ **PASS:** Request should return 200 status
   - ✅ **PASS:** Response should contain users array

5. **Navigate to Roles page**
6. **Check network requests:**
   - ✅ **PASS:** Should see request to `/api/v1/roles`
   - ✅ **PASS:** Request should return 200 status
   - ✅ **PASS:** Response should contain roles array

### Expected Result:

✅ API calls are made correctly and return expected data.

---

## Test 10: Cross-Browser Testing (Optional)

**Steps:**

1. **Test in Chrome/Edge:**

   - Repeat Tests 1-9
   - ✅ **PASS:** All tests should pass

2. **Test in Firefox:**

   - Repeat Tests 1-9
   - ✅ **PASS:** All tests should pass

3. **Test in Safari (if available):**
   - Repeat Tests 1-9
   - ✅ **PASS:** All tests should pass

### Expected Result:

✅ FR7 implementation works consistently across browsers.

---

## Quick Test Checklist

Use this checklist for a quick verification:

- [ ] Tenant Admin can see Users/Roles in sidebar
- [ ] Tenant Admin can access Users page
- [ ] Tenant Admin can access Roles page
- [ ] QC role cannot see Users/Roles in sidebar
- [ ] QC role is redirected when accessing Users directly
- [ ] QC role is redirected when accessing Roles directly
- [ ] Users list shows only required roles (no Super Admin)
- [ ] Roles list shows only required roles (no Super Admin)
- [ ] Users page description matches FR7 requirements
- [ ] Roles page description matches FR7 requirements
- [ ] Users page is read-only (no edit/create/delete)
- [ ] Roles page is read-only (no edit/create/delete)
- [ ] No console errors
- [ ] API calls work correctly

---

## Common Issues and Troubleshooting

### Issue: Users/Roles not visible in sidebar for Tenant Admin

**Solution:**

- Check that you selected "Tenant Admin" role (not "Platform Admin")
- Refresh the page and try again
- Check browser console for errors

### Issue: Users list shows all users (including Super Admin)

**Solution:**

- Check that filtering logic is working in `useUsers` hook
- Verify API is returning correct data
- Check browser console for errors

### Issue: Access control not working (non-admin can access)

**Solution:**

- Check that `ProtectedAdminRoute` is wrapping the routes
- Verify `canManageEntities()` function is working
- Check browser console for errors

### Issue: Page redirects even for Tenant Admin

**Solution:**

- Verify profile store has correct profile selected
- Check that `canManageEntities()` returns true for Tenant Admin
- Check browser console for errors

---

## Test Data Requirements

For comprehensive testing, ensure your test data includes:

1. **Users with different roles:**

   - At least one user with role ID 1 (Entity Administrator)
   - At least one user with role ID 3 (Client side Stakeholder)
   - At least one user with role ID 4 (Customer Support Supervisor)
   - At least one user with role ID 5 (Customer Support Agent)
   - At least one user with role ID 6 (Quality Control Analyst)
   - Optionally: one user with role ID 2 (Super Admin) - should be filtered out

2. **Roles data:**
   - All 5 required roles should exist in the API
   - Roles should have permissions defined

---

## Success Criteria

FR7 is fully met when:

✅ **Access Control:**

- Only Tenant Admin and Platform Admin can access Users/Roles pages
- Non-admin roles are redirected to role picker
- Sidebar navigation conditionally shows/hides based on role

✅ **Filtering:**

- Users list shows only users with required roles (1, 3, 4, 5, 6)
- Roles list shows only required roles (1, 3, 4, 5, 6)
- Super Admin (role ID 2) is excluded from both lists

✅ **Read-Only:**

- No edit/create/delete buttons on Users page
- No edit/create/delete buttons on Roles page
- Tables are display-only

✅ **Descriptions:**

- Users page description matches FR7 requirements
- Roles page description matches FR7 requirements
- Both clearly state read-only nature

✅ **Error Handling:**

- Pages handle API errors gracefully
- Empty states are handled correctly
- No console errors

---

## Notes

- **Scorecards List:** Per FR7, scorecards list is intentionally omitted (no endpoint exists)
- **Platform Admin:** Platform Admin should have same access as Tenant Admin (both can access Users/Roles)
- **Backend Enforcement:** While frontend enforces access control, backend also enforces via role middleware

---

## Additional Verification

For automated verification, run the E2E tests:

```bash
npm run test:e2e
```

This will run Playwright tests including `admin-access.spec.ts` which covers:

- Access control for different roles
- Sidebar navigation visibility
- Direct route access attempts
- Filtered lists display




