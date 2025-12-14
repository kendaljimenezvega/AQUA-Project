# AQUA User Guide: Viewer

## Overview

The **Viewer** profile is designed for client-side stakeholders who need to monitor high-level performance trends without access to personally identifiable information (PII) or detailed call data.

**Default Landing Page:** Analytics/Statistics (`/analytics`)

---

## Key Capabilities

### ✅ What You Can Do

- **View Analytics**: Access aggregate statistics and performance charts
- **Monitor Trends**: Track high-level performance metrics over time
- **Filter Statistics**: Filter by date range, company, project, and agent (aggregate only)
- **Export Statistics**: Export analytics data as CSV or JSON (if implemented)

### ❌ What You Cannot Do

- View call details (no access to individual calls)
- View transcripts (no access to conversation text)
- Listen to audio (no access to call recordings)
- See agent names or customer information (PII protection)
- Access Calls Library (no individual call access)
- Upload files (QC and Supervisor only)
- Add feedback or override scores (QC only)
- Manage agents, teams, or companies (Tenant Admin only)

---

## Getting Started

### 1. Selecting Your Profile

1. When you first open AQUA, you'll see the **Role Picker** screen
2. Select **"Viewer"** from the available profiles
3. You'll be automatically routed to the **Analytics/Statistics** page

### 2. Switching Profiles

- Click the **Role Selector** in the top navigation bar
- Choose a different profile to switch views
- Note: Switching profiles will reset your current session context

### 3. Limited Viewer Mode Indicator

- You'll see a **"Limited viewer mode"** indicator in the interface
- This confirms you're in viewer mode with restricted access
- All data shown is aggregate only, with no PII

---

## Main Features

### 📊 Analytics/Statistics (Charts Only)

**Location:** Main navigation → "Analytics"

**Overview:**

The Analytics page provides aggregate statistics and performance metrics. All data is anonymized and aggregated - no individual call details or PII are shown.

**Summary KPIs:**

- **Average Score**: Overall quality score (aggregate)
  - Uses Final Score when present, otherwise AI Score
  - Source badge shows: "Using AI Score", "Using Final Score", or "Using Mixed Scores"
  - No individual call scores shown
- **Percent Flagged**: Percentage of calls with flags (aggregate)
  - Overall flagged percentage
  - Breakdown by flag severity (High/Medium/Low)
  - No individual call flags shown
- **Top Recurring Issues**: Most common problems identified (aggregate)
  - Derived from flag labels and call summaries
  - Shows trends, not specific calls
  - No agent or customer names

**Filters:**

Available filters:
- **Date Range**: Filter by date (from/to)
- **Company**: Filter by company (aggregate data only)
- **Project**: Filter by project (aggregate data only)
- **Agent**: Filter by agent (aggregate data only, agent names may be anonymized)

**Note:** All filters return aggregate data only. No individual call details are accessible.

**Widgets:**

1. **Average Score by Agent**
   - Shows performance per agent (aggregate)
   - Agent names may be anonymized (e.g., "Agent A", "Agent B")
   - No individual call access
   - Clicking does NOT open call details (viewer restriction)

2. **Average Score by Company**
   - Shows performance per company (aggregate)
   - Helps identify company-specific patterns
   - No individual call access
   - Clicking does NOT open call details (viewer restriction)

3. **Trend by Date**
   - Shows score trends over time (aggregate)
   - Helps identify improvement or decline patterns
   - No individual call access
   - Clicking does NOT open call details (viewer restriction)

4. **Flag Distribution**
   - Shows breakdown of flags by severity (aggregate)
   - No individual call flags shown
   - Clicking does NOT open call details (viewer restriction)

**Drill-Through Restrictions:**

- **No Drill-Through**: Clicking metrics does NOT open Calls Library
- This is a security feature to prevent access to individual calls
- All data remains at aggregate level

**Export (if implemented):**

- **Export as CSV**: Download statistics as CSV file (aggregate data only)
- **Export as JSON**: Download statistics as JSON file (aggregate data only)
- File names include filter context (e.g., date range)
- Exported data contains no PII

**Source Disclosure:**

- Statistics view shows a badge indicating score source:
  - "Using AI Score": All calls use AI scores
  - "Using Final Score": All calls use Final scores (QC overrides)
  - "Using Mixed Scores": Some calls have Final, some use AI

**Aggregation Rules:**

- All metrics use **Final Score** when present, otherwise **AI Score**
- This ensures QC overrides are reflected in reporting
- Source badge indicates which score type is being used

**Privacy Protection:**

- No agent names (may be anonymized)
- No customer information
- No call transcripts
- No audio access
- No individual call details
- All data is aggregate only

---

## Workflow Examples

### Example 1: Monthly Performance Review

1. **Open Analytics Dashboard**
   - Select "Viewer" profile
   - You'll land on the Analytics page
   - Note the "Limited viewer mode" indicator

2. **Set Date Range**
   - Filter by "Last 30 days" or specific month
   - Review Summary KPIs for overview

3. **Review Average Score**
   - Check overall performance for the period
   - Compare with previous periods (change date range)
   - Note if using Final Score or AI Score

4. **Check Flag Distribution**
   - Review percent of calls flagged
   - Check breakdown by severity (High/Medium/Low)
   - Identify if flag rate is improving or worsening

5. **Review Top Recurring Issues**
   - Check most common problems identified
   - Note trends in issue types
   - Understand focus areas for improvement

6. **Analyze Trends**
   - Review "Trend by Date" widget
   - Identify improvement or decline patterns
   - Note any significant changes over time

7. **Export Data** (if available)
   - Export statistics for reporting
   - Share with stakeholders
   - Document trends for planning

---

### Example 2: Company Performance Comparison

1. **Filter by Company**
   - Select specific company from filter
   - Review their aggregate metrics

2. **Compare Companies**
   - Change company filter to compare
   - Note differences in average scores
   - Compare flag distributions

3. **Review Company Trends**
   - Check "Trend by Date" for each company
   - Identify which companies are improving
   - Note any concerning trends

4. **Export Comparison** (if available)
   - Export data for each company
   - Create comparison reports
   - Share with stakeholders

---

### Example 3: Project Performance Analysis

1. **Filter by Project**
   - Select specific project from filter
   - Review project aggregate metrics

2. **Check Project Health**
   - Review average score for project
   - Check flag distribution
   - Review top recurring issues

3. **Compare Projects**
   - Change project filter to compare
   - Identify best and worst performing projects
   - Note patterns across projects

4. **Review Trends**
   - Check "Trend by Date" for each project
   - Identify projects needing attention
   - Track improvement over time

---

## Tips and Best Practices

### Understanding Aggregate Data

1. **Focus on Trends**
   - Viewer mode shows trends, not individual calls
   - Look for patterns over time
   - Compare periods to identify changes

2. **Use Filters Effectively**
   - Filter by date to see trends
   - Filter by company/project to compare
   - Combine filters for specific insights

3. **Understand Limitations**
   - You cannot see individual call details
   - You cannot access transcripts or audio
   - All data is aggregate only

4. **Respect Privacy**
   - Viewer mode protects PII
   - Agent names may be anonymized
   - No customer information is shown

### Working with Statistics

**Average Score:**
- Aggregate quality score across all calls
- Uses Final Score when available (QC overrides)
- Source badge shows which score type is used

**Percent Flagged:**
- Percentage of calls with quality issues
- Breakdown by severity helps prioritize
- Trends show if quality is improving

**Top Recurring Issues:**
- Most common problems identified
- Helps understand focus areas
- Trends show if issues are being resolved

**Trend Analysis:**
- Shows performance over time
- Helps identify improvement or decline
- Compare periods to see changes

---

## Troubleshooting

### Issue: Analytics Not Loading

**Possible Causes:**
- Network error
- API endpoint issue
- No data for selected filters

**Solutions:**
- Check browser console for errors
- Verify network connection
- Try adjusting date range filter
- Check if API is responding

---

### Issue: No Data Showing

**Possible Causes:**
- Date range excludes all data
- Filters too restrictive
- No calls in selected period

**Solutions:**
- Expand date range
- Remove or adjust filters
- Check if data exists for period

---

### Issue: Cannot Access Call Details

**Expected Behavior:**
- Viewer role cannot access call details
- This is a security feature, not a bug
- All data remains at aggregate level

**Solutions:**
- This is by design - viewer mode is aggregate only
- If you need call details, contact your administrator
- You may need a different role (Supervisor or QC)

---

### Issue: Agent Names Not Showing

**Expected Behavior:**
- Agent names may be anonymized in viewer mode
- This protects privacy and PII
- You'll see aggregate data by agent, but names may be hidden

**Solutions:**
- This is by design for privacy protection
- Aggregate data is still available
- Contact administrator if you need agent-level access

---

## Access Control

### What You Can Access

- ✅ Analytics/Statistics (aggregate data only)
- ✅ Performance trends and metrics
- ✅ Filter statistics by date, company, project, agent
- ✅ Export statistics (if implemented, aggregate only)

### What You Cannot Access

- ❌ Individual call details
- ❌ Call transcripts
- ❌ Audio recordings
- ❌ Calls Library
- ❌ Agent names (may be anonymized)
- ❌ Customer information (PII protection)
- ❌ QC feedback
- ❌ Upload functionality
- ❌ Agent/team/company management

---

## Privacy and Security

### Data Protection

**No PII Access:**
- No agent names (may be anonymized)
- No customer information
- No call transcripts
- No audio recordings
- No individual call details

**Aggregate Only:**
- All data is aggregated
- No individual call access
- Statistics show trends, not specifics
- Privacy is protected by design

**Limited Viewer Mode:**
- Clear indicator shows restricted access
- All features respect viewer limitations
- No way to access restricted data

---

## Frequently Asked Questions

### Q: Why can't I see individual calls?

**A:** Viewer mode is designed to show aggregate statistics only. This protects privacy and prevents access to personally identifiable information. If you need call details, contact your administrator.

### Q: Why are agent names anonymized?

**A:** Agent names may be anonymized to protect privacy. You can still see aggregate performance by agent, but individual identities are protected.

### Q: Can I export data for reporting?

**A:** If the export feature is implemented, you can export aggregate statistics as CSV or JSON. The exported data contains no PII and remains at aggregate level.

### Q: How do I compare performance over time?

**A:** Use the date range filter to select different periods, then compare the Summary KPIs. The "Trend by Date" widget also shows performance over time.

### Q: What does "Using Final Score" mean?

**A:** It means QC analysts have reviewed calls and overridden AI scores. The Final Score reflects human judgment and is used in all statistics when available.

---

## Support

If you encounter issues or have questions:

1. Check this user guide for common solutions
2. Review error messages for specific guidance
3. Contact your system administrator
4. Check the browser console for technical details (F12)

**Note:** If you need access to individual call details, transcripts, or audio, you'll need to request a different role (Supervisor or QC) from your administrator.

---

**Last Updated:** Based on AQUA MVP implementation
**Profile ID:** `viewer`
**Backend Role ID:** `3` (Client side Stakeholder)







