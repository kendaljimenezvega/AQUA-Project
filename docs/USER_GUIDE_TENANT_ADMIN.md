# AQUA User Guide: Tenant Admin

## Overview

The **Tenant Admin** profile is designed for entity administrators who manage organizational structure, including agents, teams, companies, and users within their tenant.

**Default Landing Page:** Agents (`/agents`)

---

## Key Capabilities

### ✅ What You Can Do

- **Manage Agents**: Create, view, and delete agents (if API supports write endpoints)
- **Manage Teams**: Create, view, and delete teams (if API supports write endpoints)
- **Manage Companies**: Create, view, and delete companies (if API supports write endpoints)
- **View Users**: View user list (read-only)
- **View Roles**: View role list (read-only)
- **View Calls**: Access Calls Library (read-only)
- **View Analytics**: Access Analytics/Statistics (read-only)

### ❌ What You Cannot Do

- Upload audio files (QC and Supervisor only)
- Add manual feedback (QC only)
- Override scores (QC only)
- Edit users or roles (read-only in MVP)
- Access scorecards list (endpoint not available)

---

## Getting Started

### 1. Selecting Your Profile

1. When you first open AQUA, you'll see the **Role Picker** screen
2. Select **"Tenant Admin"** from the available profiles
3. You'll be automatically routed to the **Agents** page

### 2. Switching Profiles

- Click the **Role Selector** in the top navigation bar
- Choose a different profile to switch views
- Note: Switching profiles will reset your current session context

---

## Main Features

### 👥 Agents Management

**Location:** Main navigation → "Agents"

**Overview:**

The Agents page allows you to manage customer support agents in your organization. You can create new agents, view existing ones, and delete agents (if API supports write endpoints).

**Viewing Agents:**

- **List View**: Table showing all agents
- **Columns**: Agent name, team assignment, and actions
- **Filtering**: Filter by team (if available)
- **Sorting**: Sort by name or team

**Creating Agents** (if API supports):

1. Click **"Create Agent"** or **"Add Agent"** button
2. Fill in required fields:
   - **Name**: Agent's full name
   - **Team**: Select team assignment (if applicable)
3. Click **"Save"** or **"Create"**
4. New agent appears in the list

**Deleting Agents** (if API supports):

1. Find the agent in the list
2. Click **"Delete"** button or action
3. Confirm deletion in the dialog
4. Agent is removed from the list

**Note:** If the API does not support write endpoints (POST/DELETE), the Agents page will be read-only. Create and Delete buttons will not appear.

**Dependencies:**

- If an agent is referenced by calls, deletion may show a warning
- Check for dependent data before deleting
- Some agents may be protected from deletion

---

### 👥 Teams Management

**Location:** Main navigation → "Teams"

**Overview:**

The Teams page allows you to manage teams in your organization. You can create new teams, view existing ones, and delete teams (if API supports write endpoints).

**Viewing Teams:**

- **List View**: Table showing all teams
- **Columns**: Team name, member count (if available), and actions
- **Filtering**: Filter by name (if available)
- **Sorting**: Sort by name

**Creating Teams** (if API supports):

1. Click **"Create Team"** or **"Add Team"** button
2. Fill in required fields:
   - **Name**: Team name
3. Click **"Save"** or **"Create"**
4. New team appears in the list

**Deleting Teams** (if API supports):

1. Find the team in the list
2. Click **"Delete"** button or action
3. Confirm deletion in the dialog
4. Team is removed from the list

**Note:** If the API does not support write endpoints (POST/DELETE), the Teams page will be read-only. Create and Delete buttons will not appear.

**Dependencies:**

- If a team has assigned agents, deletion may show a warning
- Check for dependent data before deleting
- Some teams may be protected from deletion

---

### 🏢 Companies Management

**Location:** Main navigation → "Companies"

**Overview:**

The Companies page allows you to manage companies in your organization. You can create new companies, view existing ones, and delete companies (if API supports write endpoints).

**Viewing Companies:**

- **List View**: Table showing all companies
- **Columns**: Company name and actions
- **Filtering**: Filter by name (if available)
- **Sorting**: Sort by name (A→Z / Z→A)

**Creating Companies** (if API supports):

1. Click **"Create Company"** or **"Add Company"** button
2. Fill in required fields:
   - **Name**: Company name
3. Click **"Save"** or **"Create"**
4. New company appears in the list

**Deleting Companies** (if API supports):

1. Find the company in the list
2. Click **"Delete"** button or action
3. Confirm deletion in the dialog
4. Company is removed from the list

**Note:** If the API does not support write endpoints (POST/DELETE), the Companies page will be read-only. Create and Delete buttons will not appear.

**Dependencies:**

- If a company has associated calls or projects, deletion may show a warning
- Check for dependent data before deleting
- Some companies may be protected from deletion

**Usage in Uploads:**

- Companies you create are available in the Upload metadata dropdown
- QC and Supervisor can select your companies when uploading files
- Ensure company names are clear and consistent

---

### 👤 Users Management (Read-Only)

**Location:** Main navigation → "Users" (Admin section)

**Overview:**

The Users page displays all users in your tenant. This is a **read-only** view in the MVP - you can view but not edit or create users.

**Viewing Users:**

- **List View**: Table showing all users
- **Columns**: User name, role, and other details (if available)
- **Filtering**: May be available based on API support
- **Roles Shown**: QC, CSA, Supervisor, Viewer, Tenant Admin

**Note:** User creation, editing, and deletion are not available in the MVP. This is a read-only view for reference.

---

### 🛡️ Roles Management (Read-Only)

**Location:** Main navigation → "Roles" (Admin section)

**Overview:**

The Roles page displays all roles in your tenant. This is a **read-only** view in the MVP - you can view but not edit or create roles.

**Viewing Roles:**

- **List View**: Table showing all roles
- **Columns**: Role name, permissions, and other details (if available)
- **Roles Shown**:
  - Quality Control Analyst (QC)
  - Customer Support Agent (CSA)
  - Customer Support Supervisor
  - Client side Stakeholder (Viewer)
  - Entity Administrator (Tenant Admin)

**Permissions Display:**

- Each role shows its associated permissions
- Permissions indicate what each role can do
- Examples: "upload", "reviewcalls", "score", "monitor", "reports"

**Note:** Role creation, editing, and deletion are not available in the MVP. This is a read-only view for reference.

---

### 📋 Calls Library (Read-Only)

**Location:** Main navigation → "Calls"

**Overview:**

As Tenant Admin, you can view the Calls Library but cannot perform QC actions. This is useful for monitoring call activity and understanding system usage.

**Access:**

- View all calls in the library
- Use filters and sorting
- View call details (read-only)
- Cannot upload files
- Cannot add feedback or override scores

**Use Cases:**

- Monitor call volume
- Review call distribution by company/project
- Understand system usage patterns
- Verify data quality

---

### 📊 Analytics/Statistics (Read-Only)

**Location:** Main navigation → "Analytics"

**Overview:**

As Tenant Admin, you can view Analytics/Statistics to monitor overall performance. This is useful for understanding organizational quality trends.

**Access:**

- View all statistics and metrics
- Use filters and date ranges
- Export statistics (if implemented)
- Cannot drill through to individual calls (viewer-like restrictions may apply)

**Use Cases:**

- Monitor overall quality trends
- Review performance by company/project
- Track improvement over time
- Export data for reporting

---

## Workflow Examples

### Example 1: Setting Up a New Team

1. **Create Team**
   - Navigate to "Teams" page
   - Click "Create Team"
   - Enter team name (e.g., "Support Team A")
   - Save

2. **Create Agents**
   - Navigate to "Agents" page
   - Click "Create Agent"
   - Enter agent name
   - Assign to team (select team created in step 1)
   - Save
   - Repeat for each agent

3. **Verify Setup**
   - Check Teams page - team should show member count
   - Check Agents page - agents should show team assignment
   - Verify agents appear in Calls Library filters

---

### Example 2: Adding a New Company

1. **Create Company**
   - Navigate to "Companies" page
   - Click "Create Company"
   - Enter company name
   - Save

2. **Verify Availability**
   - Company should appear in:
     - Companies list
     - Upload metadata dropdown (for QC/Supervisor)
     - Calls Library filters
     - Analytics filters

3. **Usage**
   - QC/Supervisor can now select this company when uploading files
   - Calls can be associated with this company
   - Analytics can filter by this company

---

### Example 3: Organizational Review

1. **Review Users**
   - Navigate to "Users" page
   - Review all users and their roles
   - Verify role assignments are correct

2. **Review Roles**
   - Navigate to "Roles" page
   - Review available roles and permissions
   - Understand what each role can do

3. **Review Structure**
   - Check Teams page - verify team organization
   - Check Agents page - verify agent assignments
   - Check Companies page - verify company list

4. **Monitor Activity**
   - View Calls Library to see call volume
   - View Analytics to see performance trends
   - Identify areas needing attention

---

## Tips and Best Practices

### Managing Organizational Structure

1. **Plan Before Creating**
   - Plan your team structure before creating teams
   - Ensure company names are consistent
   - Use clear, descriptive names

2. **Maintain Consistency**
   - Use consistent naming conventions
   - Keep team and company names standardized
   - Document organizational structure

3. **Check Dependencies**
   - Before deleting, check for dependencies
   - Agents assigned to teams
   - Calls associated with companies
   - Projects linked to companies

4. **Regular Review**
   - Periodically review organizational structure
   - Remove unused teams/companies
   - Update agent assignments as needed

### Understanding Read-Only Features

**Users and Roles:**
- These are read-only in the MVP
- You can view but not edit
- Contact system administrator for changes

**Calls and Analytics:**
- You can view but not perform QC actions
- Useful for monitoring and oversight
- Cannot upload, add feedback, or override scores

---

## Troubleshooting

### Issue: Cannot Create Agent/Team/Company

**Possible Causes:**
- API does not support write endpoints
- Missing required fields
- Validation error

**Solutions:**
- Check if Create/Delete buttons are visible
- If buttons are missing, API doesn't support writes (read-only mode)
- Verify all required fields are filled
- Check for error messages
- Review browser console for details

---

### Issue: Cannot Delete Agent/Team/Company

**Possible Causes:**
- API does not support delete endpoints
- Item has dependencies (assigned agents, associated calls)
- Item is protected

**Solutions:**
- Check if Delete button is visible
- If button is missing, API doesn't support deletes
- Check for dependency warnings
- Remove dependencies before deleting
- Verify item is not protected

---

### Issue: Created Item Not Appearing

**Possible Causes:**
- Save failed silently
- List not refreshed
- API error

**Solutions:**
- Refresh the page
- Check for error messages
- Verify save was successful
- Check browser console for errors
- Verify API response

---

### Issue: Users/Roles Page Empty

**Possible Causes:**
- API endpoint not available
- No users/roles in system
- Permission issue

**Solutions:**
- Check if endpoint exists in API
- Verify API is responding
- Check browser console for errors
- Contact system administrator

---

## Access Control

### What You Can Access

- ✅ Agents management (create/delete if API supports)
- ✅ Teams management (create/delete if API supports)
- ✅ Companies management (create/delete if API supports)
- ✅ Users list (read-only)
- ✅ Roles list (read-only)
- ✅ Calls Library (read-only)
- ✅ Analytics/Statistics (read-only)

### What You Cannot Access

- ❌ Upload functionality (QC and Supervisor only)
- ❌ Editing scores or feedback (QC only)
- ❌ Score override (QC only)
- ❌ User/role editing (read-only in MVP)
- ❌ Scorecards list (endpoint not available)

---

## API Endpoint Support

### Write Endpoints (Conditional)

The following features are **only available if the API supports write endpoints**:

- **POST /api/v1/admin/agents**: Create agent
- **DELETE /api/v1/admin/agents/:id**: Delete agent
- **POST /api/v1/admin/teams**: Create team
- **DELETE /api/v1/admin/teams/:id**: Delete team
- **POST /api/v1/admin/companies**: Create company
- **DELETE /api/v1/admin/companies/:id**: Delete company

**If these endpoints don't exist:**
- Pages will be read-only
- Create/Delete buttons will not appear
- You can only view existing data

### Read Endpoints (Always Available)

- **GET /api/v1/admin/agents**: List agents
- **GET /api/v1/admin/teams**: List teams
- **GET /api/v1/admin/companies**: List companies
- **GET /api/v1/users**: List users (read-only)
- **GET /api/v1/roles**: List roles (read-only)

---

## Frequently Asked Questions

### Q: Why can't I create or delete agents/teams/companies?

**A:** This depends on whether the API supports write endpoints. If the API doesn't have POST/DELETE endpoints for these resources, the pages will be read-only. Check if Create/Delete buttons are visible - if not, the API doesn't support writes.

### Q: Can I edit users or roles?

**A:** No, users and roles are read-only in the MVP. You can view them but cannot edit, create, or delete. Contact your system administrator for user/role management.

### Q: What's the difference between Tenant Admin and Platform Admin?

**A:** Tenant Admin manages entities within a single tenant (agents, teams, companies). Platform Admin (out of scope in MVP) would manage multiple tenants. In the MVP, Platform Admin is disabled.

### Q: Can I see scorecards?

**A:** The scorecards list endpoint is not available in the MVP. However, you can view scorecard information when viewing individual call details in the Calls Library.

### Q: Why can't I upload files or add feedback?

**A:** Those features are specific to QC and Supervisor roles. As Tenant Admin, you focus on organizational management. QC and Supervisor roles handle call review and quality control.

---

## Support

If you encounter issues or have questions:

1. Check this user guide for common solutions
2. Review error messages for specific guidance
3. Contact your system administrator
4. Check the browser console for technical details (F12)
5. Verify API endpoint availability for write operations

---

**Last Updated:** Based on AQUA MVP implementation
**Profile ID:** `tenant-admin`
**Backend Role ID:** `1` (Entity Administrator)







