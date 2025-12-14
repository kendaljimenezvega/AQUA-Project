# AQUA User Guides Index

This directory contains comprehensive user guide documentation for each profile available in the AQUA application.

## Available Profiles

### 1. [Quality Control (QC)](./USER_GUIDE_QUALITY_CONTROL.md)

**Profile ID:** `qc`
**Backend Role ID:** `6` (Quality Control Analyst)
**Default Route:** `/calls`

**Primary Responsibilities:**
- Upload audio files for analysis
- Review calls and AI-generated scores
- Add manual feedback and coaching pointers
- Override scores when needed
- Monitor upload status

**Key Features:**
- Full access to Calls Library
- Upload functionality
- Manual feedback editing
- Score override capability
- Limited analytics access

---

### 2. [Customer Support Agent (CSA)](./USER_GUIDE_CUSTOMER_SUPPORT_AGENT.md)

**Profile ID:** `csa`
**Backend Role ID:** `5` (Customer Support Agent)
**Default Route:** `/calls`

**Primary Responsibilities:**
- Review own call performance
- Understand quality scores
- Learn from QC feedback
- Identify areas for improvement

**Key Features:**
- Read-only access to own calls
- View QC feedback and coaching pointers
- Audio playback and transcript review
- No write permissions

---

### 3. [Supervisor](./USER_GUIDE_SUPERVISOR.md)

**Profile ID:** `supervisor`
**Backend Role ID:** `4` (Customer Support Supervisor)
**Default Route:** `/analytics`

**Primary Responsibilities:**
- Monitor team performance trends
- Identify outliers and issues
- Review representative calls
- Use QC feedback for team coaching
- Prepare coaching sessions

**Key Features:**
- Full analytics/statistics access
- Drill-through from statistics to calls
- Read-only call details access
- Export statistics (if implemented)
- Team performance monitoring

---

### 4. [Viewer](./USER_GUIDE_VIEWER.md)

**Profile ID:** `viewer`
**Backend Role ID:** `3` (Client side Stakeholder)
**Default Route:** `/analytics`

**Primary Responsibilities:**
- Monitor high-level performance trends
- Review aggregate statistics
- Track quality metrics over time
- Export data for reporting

**Key Features:**
- Charts and aggregate data only
- No access to individual calls
- No PII (personally identifiable information)
- Privacy-protected view
- Export capabilities (if implemented)

---

### 5. [Tenant Admin](./USER_GUIDE_TENANT_ADMIN.md)

**Profile ID:** `tenant-admin`
**Backend Role ID:** `1` (Entity Administrator)
**Default Route:** `/agents`

**Primary Responsibilities:**
- Manage organizational structure
- Create/delete agents, teams, companies
- View users and roles
- Monitor system usage

**Key Features:**
- Agent/team/company management (if API supports)
- Users and roles view (read-only)
- Calls Library access (read-only)
- Analytics access (read-only)

---

## Quick Reference

### Profile Comparison

| Feature | QC | CSA | Supervisor | Viewer | Tenant Admin |
|---------|----|----|-----------|--------|--------------|
| Upload Files | ✅ | ❌ | ❌ | ❌ | ❌ |
| View All Calls | ✅ | ❌* | ✅ | ❌ | ✅ (read-only) |
| View Own Calls | ✅ | ✅ | ✅ | ❌ | ✅ (read-only) |
| Add Feedback | ✅ | ❌ | ❌ | ❌ | ❌ |
| Override Scores | ✅ | ❌ | ❌ | ❌ | ❌ |
| Analytics/Stats | ⚠️ Limited | ❌ | ✅ Full | ✅ Charts Only | ✅ (read-only) |
| Manage Agents | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage Teams | ❌ | ❌ | ❌ | ❌ | ✅ |
| Manage Companies | ❌ | ❌ | ❌ | ❌ | ✅ |
| View Users/Roles | ❌ | ❌ | ❌ | ❌ | ✅ (read-only) |

*CSA can only view own calls if API supports self-scope filtering

### Default Landing Pages

- **QC**: Calls Library (`/calls`)
- **CSA**: Calls Library (`/calls`)
- **Supervisor**: Analytics (`/analytics`)
- **Viewer**: Analytics (`/analytics`)
- **Tenant Admin**: Agents (`/agents`)

### Permissions Summary

**Quality Control (QC):**
- Upload, review, feedback, score override
- Full call access, limited analytics

**Customer Support Agent (CSA):**
- Read-only own calls
- View QC feedback
- No write permissions

**Supervisor:**
- Full analytics access
- All calls read-only
- Drill-through capabilities
- Export statistics

**Viewer:**
- Aggregate statistics only
- No individual call access
- Privacy-protected
- Charts and trends

**Tenant Admin:**
- Organizational management
- Agent/team/company CRUD (if API supports)
- Users/roles view (read-only)
- Calls/analytics view (read-only)

---

## Getting Started

1. **Select Your Profile**: When you first open AQUA, choose your profile from the Role Picker
2. **Read Your Guide**: Open the user guide for your profile using the links above
3. **Explore Features**: Follow the workflow examples in your guide
4. **Get Help**: Check the Troubleshooting section in your guide for common issues

---

## Common Workflows

### For Quality Control Analysts

1. Upload audio files → Monitor status → Review calls → Add feedback → Override scores if needed

### For Customer Support Agents

1. View own calls → Review scores → Read QC feedback → Apply learnings to future calls

### For Supervisors

1. Check analytics → Identify trends → Drill into issues → Review calls → Use QC feedback for coaching

### For Viewers

1. View analytics → Filter by date/company/project → Review trends → Export data for reporting

### For Tenant Admins

1. Manage agents/teams/companies → Review organizational structure → Monitor system usage

---

## Additional Resources

- **PRD Document**: `PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md`
- **API Documentation**: `API_CONTRACT.md`
- **Manual Testing Guide**: `MANUAL_TESTING_GUIDE.md`
- **Troubleshooting Guide**: `TROUBLESHOOTING_API_ERRORS.md`

---

## Support

If you need help:

1. **Check Your Profile Guide**: Each guide has a Troubleshooting section
2. **Review Error Messages**: They often provide specific guidance
3. **Contact Administrator**: For access or permission issues
4. **Check Browser Console**: Press F12 for technical details

---

## Document Status

All user guides are based on the AQUA MVP implementation and reflect the current feature set as of the hackathon deliverable.

**Last Updated:** Based on AQUA MVP implementation
**Status:** Complete for all 5 operational profiles

---

## Notes

- **Platform Admin** profile exists but is disabled (out of scope for MVP)
- Some features may be read-only if API endpoints don't support write operations
- Export functionality may not be available in all implementations
- Self-scope filtering for CSA may not be supported by all API implementations







