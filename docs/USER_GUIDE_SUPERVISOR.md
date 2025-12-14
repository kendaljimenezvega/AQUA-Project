# AQUA User Guide: Supervisor

## Overview

The **Supervisor** profile is designed for customer support supervisors who monitor team performance, identify trends, review representative calls, and use QC feedback for team coaching.

**Default Landing Page:** Analytics/Statistics (`/analytics`)

---

## Key Capabilities

### ✅ What You Can Do

- **View Analytics**: Access full statistics and performance metrics
- **View All Calls**: Access the complete calls library with full filtering and sorting
- **Review Call Details**: View comprehensive call analysis for any call
- **Drill-Through Analysis**: Click statistics to open prefiltered Calls Library
- **Export Statistics**: Export analytics data as CSV or JSON (if implemented)
- **Monitor Trends**: Track team performance over time
- **Identify Issues**: Spot recurring problems and outliers
- **Team Coaching**: Use QC feedback to prepare coaching sessions

### ❌ What You Cannot Do

- Upload audio files (QC only)
- Add manual feedback (QC only)
- Override scores (QC only)
- Manage agents, teams, or companies (Tenant Admin only)
- Access user/role management (Tenant Admin only)

---

## Getting Started

### 1. Selecting Your Profile

1. When you first open AQUA, you'll see the **Role Picker** screen
2. Select **"Supervisor"** from the available profiles
3. You'll be automatically routed to the **Analytics/Statistics** page

### 2. Switching Profiles

- Click the **Role Selector** in the top navigation bar
- Choose a different profile to switch views
- Note: Switching profiles will reset your current session context

---

## Main Features

### 📊 Analytics/Statistics

**Location:** Main navigation → "Analytics"

**Overview:**

The Analytics page provides comprehensive statistics and performance metrics for your team. This is your primary dashboard for monitoring quality and identifying trends.

**Summary KPIs:**

- **Average Score**: Overall team quality score
  - Uses Final Score when present, otherwise AI Score
  - Source badge shows: "Using AI Score", "Using Final Score", or "Using Mixed Scores"
- **Percent Flagged**: Percentage of calls with flags
  - Overall flagged percentage
  - Breakdown by flag severity (High/Medium/Low)
- **Top Recurring Issues**: Most common problems identified
  - Derived from flag labels and call summaries
  - Helps prioritize coaching focus areas

**Filters:**

Available filters:
- **Date Range**: Filter by date (from/to)
- **Company**: Filter by company
- **Project**: Filter by project
- **Agent**: Filter by specific agent

**Widgets:**

1. **Average Score by Agent**
   - Shows performance per agent
   - Helps identify top performers and those needing support
   - Click to drill through to agent's calls

2. **Average Score by Company**
   - Shows performance per company
   - Helps identify company-specific patterns
   - Click to drill through to company's calls

3. **Trend by Date**
   - Shows score trends over time
   - Helps identify improvement or decline patterns
   - Click to drill through to specific date range

4. **Flag Distribution**
   - Shows breakdown of flags by severity
   - Helps prioritize coaching focus
   - Click to drill through to flagged calls

**Drill-Through:**

- Click any metric or widget to open Calls Library
- Calls Library opens with filters pre-applied based on your selection
- Returning to Analytics preserves your filter context

**Export (if implemented):**

- **Export as CSV**: Download statistics as CSV file
- **Export as JSON**: Download statistics as JSON file
- File names include filter context (e.g., date range)

**Source Disclosure:**

- Statistics view shows a badge indicating score source:
  - "Using AI Score": All calls use AI scores
  - "Using Final Score": All calls use Final scores (QC overrides)
  - "Using Mixed Scores": Some calls have Final, some use AI

**Aggregation Rules:**

- All metrics use **Final Score** when present, otherwise **AI Score**
- This ensures QC overrides are reflected in reporting
- Source badge indicates which score type is being used

---

### 📋 Calls Library

**Location:** Main navigation → "Calls"

**Overview:**

The Calls Library displays all calls in a sortable, filterable table. Use this to review individual calls and drill into specific issues.

**Columns:**

- **Date/Time**: Call timestamp (UTC or tenant timezone)
- **Company**: Associated company
- **Project**: Associated project
- **Agent**: Agent who handled the call
- **Flags**: Visual indicator (🟢 Green / 🟡 Yellow / 🔴 Red) showing call flag severity
- **AI Score**: AI-generated quality score (0-100)
- **Final Score**: Manual override score (if set by QC)
- **Duration**: Call length
- **Actions**: Play button and "Review transcription" link

**Filtering:**

Available filters:
- **Company**: Filter by company name
- **Project**: Filter by project
- **Agent**: Filter by agent name
- **Flag**: Filter by flag severity (High/Medium/Low)
- **Date Range**: Filter by date (from/to)

**Sorting:**

Sort by:
- **Score**: Ascending/Descending (uses Final Score if available, otherwise AI Score)
- **Date**: Newest/Oldest first
- **Flag**: High to Low / Low to High
- **Company**: A→Z / Z→A
- **Project**: A→Z / Z→A
- **Agent**: A→Z / Z→A

**Row Expansion:**

- Click the **Play** button to expand a row and show audio controls
- The row expands to show:
  - Audio scrub bar with current time and total duration
  - Play/Pause toggle
  - Playback speed control

**Score Display Rules:**

- If a **Final Score** exists: Both AI Score and Final Score are shown
- If no Final Score: Only AI Score is shown
- Sorting and indicators use **Final Score** when present, otherwise **AI Score**
- A small badge shows "Source: Final" or "Source: AI" per row

**State Preservation:**

- When you open a call and return, your filters and scroll position are preserved
- This allows you to continue reviewing from where you left off

---

### 📞 Call Details (Read-Only)

**Access:** Click any call row in the Calls Library

**Overview:**

The Call Details page provides comprehensive information about a single call. All information is **read-only** - you can view but not edit.

**Tabs:**

1. **Summary Tab** (default)
   - Call summary
   - Total score (AI and Final)
   - Section scores breakdown
   - Flags with codes and severity
   - Critical emphasis indicators (for Red flags or scores <75%)

2. **Transcript Tab**
   - **Diarized Transcript**: Shows speaker labels (Agent/Customer or Speaker A/B)
   - **Raw Transcript**: Unformatted transcript text
   - Partial transcript warning if incomplete

**Note:** The "Overrides" tab is not accessible for Supervisor role. You cannot edit scores or add feedback.

**Key Information Displayed:**

**Scores:**
- **AI Score**: AI-generated quality score
- **Final Score**: QC override score (if set)
- **Override Indicator**: Shows when Final Score differs from AI Score
- **Section Scores**: Breakdown by quality dimensions

**Flags:**
- **Red Flags** (High Severity):
  - Call ends abruptly, issue not resolved
  - Score < 75%
  - Account verification not performed
  - Bad customer sentiment throughout call
- **Yellow Flags** (Medium Severity):
  - Score < 100% but not red
  - Middle sentiment throughout call
- **Green Flags** (Low/No Severity):
  - No issues detected

**Audio Controls:**

- **Play/Pause**: Start or pause audio playback
- **Seek**: Drag scrub bar to jump to any point in the call
- **Speed**: Adjust playback speed (0.5x, 1x, 1.5x, 2x)
- **Time Display**: Current time / Total duration

**QC Feedback Section:**

If a QC analyst has added manual feedback, you'll see:
- **Manual Summary**: Coaching pointers and feedback from QC
- **Read-Only Display**: You can read but not edit this feedback
- **Use for Coaching**: This feedback helps you prepare coaching sessions with agents

**Analysis Status:**

Status chip shows:
- 🟡 **Queued**: Waiting for analysis
- 🔵 **Processing**: Analysis in progress
- 🟢 **Done**: Analysis complete
- 🔴 **Failed**: Analysis failed

**Empty States:**

- Missing transcript: Shows "Transcript not available"
- Missing flags: Shows "No flags available"
- No QC feedback: Section is hidden if no feedback exists
- Failed analysis: Shows error message with details

---

## Workflow Examples

### Example 1: Daily Performance Review

1. **Open Analytics Dashboard**
   - Select "Supervisor" profile
   - You'll land on the Analytics page

2. **Set Date Range**
   - Filter by "Last 7 days" or "Today"
   - Review Summary KPIs for quick overview

3. **Check Average Score**
   - Review overall team performance
   - Compare with previous periods
   - Note if using Final Score or AI Score

4. **Identify Issues**
   - Check "Percent Flagged" - high percentage indicates problems
   - Review "Top Recurring Issues" - common problems to address
   - Look for trends in score distribution

5. **Drill into Problem Areas**
   - Click on low-performing metrics
   - Calls Library opens with filters applied
   - Review specific calls causing issues

6. **Review Representative Calls**
   - Open call details for problematic calls
   - Read QC feedback for coaching guidance
   - Listen to audio to understand context

7. **Prepare Coaching Points**
   - Use QC feedback to identify coaching topics
   - Note patterns across multiple calls
   - Prepare actionable feedback for agents

---

### Example 2: Agent Performance Review

1. **Filter by Agent**
   - In Analytics, select specific agent from filter
   - Review their average score and metrics

2. **Check Agent Trends**
   - Review "Trend by Date" widget
   - Identify improvement or decline patterns
   - Compare with team average

3. **Drill into Agent's Calls**
   - Click on agent's metric to see their calls
   - Calls Library opens filtered to that agent

4. **Review Call Details**
   - Open calls with flags or low scores
   - Read QC feedback for specific guidance
   - Listen to audio to understand issues

5. **Identify Patterns**
   - Look for recurring issues across calls
   - Note strengths and weaknesses
   - Prepare targeted coaching plan

6. **Use QC Feedback**
   - Review QC's manual summaries
   - Use coaching pointers for agent discussion
   - Reference specific calls in coaching session

---

### Example 3: Team Trend Analysis

1. **Set Time Range**
   - Filter Analytics by "Last 30 days" or "Last quarter"
   - Review overall trends

2. **Check Trend Widget**
   - Review "Trend by Date" chart
   - Identify improvement or decline periods
   - Note any significant changes

3. **Compare Periods**
   - Change date range to compare periods
   - Note score changes over time
   - Identify seasonal patterns

4. **Drill into Specific Dates**
   - Click on specific date ranges in trend
   - Review calls from that period
   - Understand what caused changes

5. **Export Data** (if available)
   - Export statistics for reporting
   - Share with management
   - Document trends for planning

---

### Example 4: Issue Investigation

1. **Identify Recurring Issue**
   - Check "Top Recurring Issues" in Analytics
   - Note the most common problems

2. **Filter by Issue Type**
   - Use flag filters to find related calls
   - Filter by specific flag severity

3. **Review Multiple Calls**
   - Open several calls with the same issue
   - Compare how different agents handled it
   - Identify best practices

4. **Read QC Feedback**
   - Review QC's analysis of each call
   - Note patterns in QC feedback
   - Identify root causes

5. **Prepare Team Training**
   - Use findings to prepare training session
   - Reference specific calls as examples
   - Share best practices with team

---

## Tips and Best Practices

### Effective Team Monitoring

1. **Review Analytics Regularly**
   - Check daily for quick overview
   - Weekly deep dive for trends
   - Monthly for strategic planning

2. **Use Drill-Through Effectively**
   - Start with high-level metrics
   - Drill down to specific calls
   - Use filters to narrow focus

3. **Leverage QC Feedback**
   - QC feedback is your coaching resource
   - Use it to prepare agent discussions
   - Reference specific calls in coaching

4. **Identify Patterns**
   - Look for recurring issues across agents
   - Identify company or project patterns
   - Spot trends before they become problems

5. **Focus on Actionable Insights**
   - Don't just review - take action
   - Use data to inform coaching
   - Share insights with team

### Understanding Scores

**AI Score:**
- Generated automatically by AI analysis
- Based on multiple quality dimensions
- May not capture all nuances

**Final Score:**
- Set by QC analyst after manual review
- Supersedes AI Score when present
- Reflects human judgment and context
- Used in all statistics and reporting

**Source Badge:**
- Indicates which score type is used in statistics
- "Using Final Score" means QC has reviewed and overridden
- "Using Mixed Scores" means some calls have overrides, some don't

### Working with Flags

**Red Flags (High Severity):**
- Require immediate attention
- Indicate critical issues
- Priority for coaching

**Yellow Flags (Medium Severity):**
- Show areas for improvement
- Not critical but should be addressed
- Good coaching opportunities

**Green Flags (Low/No Severity):**
- Confirm good performance
- No issues detected
- Use as positive examples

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

### Issue: Drill-Through Not Working

**Possible Causes:**
- Filter not applied correctly
- No calls match filters
- Navigation issue

**Solutions:**
- Check that Calls Library opens
- Verify filters are applied
- Try manual navigation to Calls Library
- Check browser console for errors

---

### Issue: Statistics Show Wrong Scores

**Possible Causes:**
- Cache not refreshed
- Final Score not being used
- API not returning Final Score

**Solutions:**
- Refresh the Analytics page
- Verify Final Score exists in Call Details
- Check source badge to see which score is used
- Verify API is returning Final Score field

---

### Issue: Export Not Working

**Possible Causes:**
- Feature not implemented
- Browser blocking download
- Data format issue

**Solutions:**
- Check if export buttons are visible
- Try different browser
- Check browser download settings
- Verify feature is available in MVP

---

## Access Control

### What You Can Access

- ✅ Analytics/Statistics (full access)
- ✅ Calls Library (all calls)
- ✅ Call Details (all calls, read-only)
- ✅ Drill-through from statistics
- ✅ Export statistics (if implemented)
- ✅ Audio playback
- ✅ Transcripts (read-only)
- ✅ QC feedback (read-only)

### What You Cannot Access

- ❌ Upload functionality (QC only)
- ❌ Editing scores or feedback (QC only)
- ❌ Score override (QC only)
- ❌ Agent/team/company management (Tenant Admin only)
- ❌ User/role management (Tenant Admin only)

---

## Frequently Asked Questions

### Q: Why do some statistics use Final Score and others use AI Score?

**A:** Statistics use Final Score when QC has overridden the AI score. The source badge shows which score type is being used. If you see "Using Mixed Scores", it means some calls have Final scores and some don't.

### Q: Can I add feedback to calls?

**A:** No, only QC analysts can add manual feedback. As a supervisor, you can read QC feedback and use it for coaching, but you cannot edit or add your own feedback.

### Q: How do I use QC feedback for coaching?

**A:** QC feedback provides specific coaching pointers for each call. Review the feedback, identify patterns across multiple calls, and use it to prepare coaching sessions with agents.

### Q: Can I export statistics for reporting?

**A:** If the export feature is implemented, you can export statistics as CSV or JSON. Check for export buttons in the Analytics page.

### Q: How often should I review analytics?

**A:** It's recommended to check analytics daily for quick overview, do a weekly deep dive for trends, and monthly for strategic planning.

---

## Support

If you encounter issues or have questions:

1. Check this user guide for common solutions
2. Review error messages for specific guidance
3. Contact your system administrator
4. Check the browser console for technical details (F12)

---

**Last Updated:** Based on AQUA MVP implementation
**Profile ID:** `supervisor`
**Backend Role ID:** `4` (Customer Support Supervisor)







