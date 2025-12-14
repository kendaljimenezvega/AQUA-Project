# AQUA User Guide: Quality Control (QC)

## Overview

The **Quality Control (QC)** profile is designed for quality control analysts who review customer support calls, analyze AI-generated scores, and provide manual feedback and coaching pointers to agents.

**Default Landing Page:** Calls Library (`/calls`)

---

## Key Capabilities

### ✅ What You Can Do

- **Upload Audio Files**: Upload single or multiple MP3 files for analysis
- **View All Calls**: Access the complete calls library with full filtering and sorting
- **Review Call Details**: View comprehensive call analysis including:
  - AI-generated summary and scores
  - Section-by-section scores
  - Flags with severity levels (Red, Yellow, Green)
  - Full transcripts (diarized and raw)
  - Audio playback controls
- **Add Manual Feedback**: Save coaching pointers and manual summaries for agents
- **Override Scores**: Set Final scores that supersede AI scores when needed
- **View Analytics**: Access limited statistics (if API supports required filters)
- **Upload Management**: Monitor upload status and progress

### ❌ What You Cannot Do

- Manage agents, teams, or companies (Tenant Admin only)
- Access user/role management (Tenant Admin only)
- Export statistics (Supervisor feature)

---

## Getting Started

### 1. Selecting Your Profile

1. When you first open AQUA, you'll see the **Role Picker** screen
2. Select **"Quality Control"** from the available profiles
3. You'll be automatically routed to the **Calls Library** page

### 2. Switching Profiles

- Click the **Role Selector** in the top navigation bar
- Choose a different profile to switch views
- Note: Switching profiles will reset your current session context

---

## Main Features

### 📤 Upload Audio Files

**Location:** Calls Library → Upload button (top right)

**Steps:**

1. Click the **"Upload"** button in the Calls Library header
2. Select one or multiple MP3 files (batch upload supported)
3. **Required Metadata** (must be selected before submission):
   - **Agent**: Choose from the dropdown list
   - **Company**: Choose from the dropdown list
   - **Project**: Choose from the dropdown list
4. Click **"Submit"** to start the upload process

**Features:**

- **Batch Upload**: Upload up to 5 files at once (max 300 MB total)
- **Progress Tracking**: See per-file and overall upload progress
- **Status Indicators**:
  - 🟡 **Queued**: File is waiting to be processed
  - 🔵 **Processing**: File is being analyzed
  - 🟢 **Done**: Analysis complete
  - 🔴 **Failed**: Analysis failed (check error message)
- **Validation**: Invalid file types or oversized files are rejected with clear error messages

**Note:** In the MVP, uploaded files return mocked analysis data. Real AI processing is not performed.

---

### 📋 Calls Library

**Location:** Main navigation → "Calls"

**Overview:**

The Calls Library displays all calls in a sortable, filterable table. This is your primary workspace for reviewing calls.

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

### 📞 Call Details

**Access:** Click any call row in the Calls Library

**Overview:**

The Call Details page provides comprehensive information about a single call, including AI analysis, scores, flags, transcripts, and audio controls.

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

3. **Overrides Tab** (QC only)
   - Score override controls
   - Manual summary/feedback editor

**Key Information Displayed:**

**Scores:**
- **AI Score**: AI-generated quality score
- **Final Score**: Manual override (if set)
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

**Analysis Status:**

Status chip shows:
- 🟡 **Queued**: Waiting for analysis
- 🔵 **Processing**: Analysis in progress
- 🟢 **Done**: Analysis complete
- 🔴 **Failed**: Analysis failed

**Empty States:**

- Missing transcript: Shows "Transcript not available"
- Missing flags: Shows "No flags available"
- Failed analysis: Shows error message with details

---

### ✍️ Adding Manual Feedback

**Location:** Call Details → Overrides Tab

**Steps:**

1. Open a call from the Calls Library
2. Navigate to the **"Overrides"** tab
3. In the **"QC Feedback"** section, you'll see a text area
4. Enter your manual summary with coaching pointers
5. Click **"Save Feedback"**
6. Confirm the save action in the dialog
7. Your feedback will be saved and visible to all roles after reload

**Best Practices:**

- Be specific about what went well
- Provide actionable coaching pointers
- Reference specific sections or timestamps if relevant
- Keep feedback constructive and professional

**Visibility:**

- Your feedback is visible to:
  - **CSA**: Read-only view of your feedback
  - **Supervisor**: Read-only view for team coaching
  - **Other QC**: Can see your feedback when reviewing the same call

---

### 🎯 Overriding Scores

**Location:** Call Details → Overrides Tab

**When to Override:**

- AI score doesn't accurately reflect call quality
- Special circumstances not captured by AI
- Disagreement with AI assessment

**Steps:**

1. Open a call from the Calls Library
2. Navigate to the **"Overrides"** tab
3. In the **"Score Override"** section:
   - Enter a **Final Score** (0-100)
   - Optionally add a **Reason** for the override
4. Click **"Override Score"** or **"Save"**
5. Confirm the override in the dialog
6. The Final Score will now be used in:
   - Calls Library sorting and indicators
   - Statistics aggregations
   - Reports and analytics

**Important Notes:**

- Final Score supersedes AI Score in all views
- Override is visible to all roles after reload
- You can update or remove the override later
- The override indicator shows when Final Score differs from AI Score

**Impact:**

- **Calls Library**: Shows both AI and Final scores, uses Final for sorting
- **Statistics**: Aggregations use Final Score when present
- **Reports**: All metrics reflect Final Score overrides

---

### 📊 Analytics/Statistics

**Location:** Main navigation → "Analytics"

**Access Level:** Limited (if API supports required filters)

**Available Features:**

- **Summary KPIs**:
  - Average score (uses Final Score when present)
  - Percent of calls flagged
  - Top recurring issues
- **Filters**: Date range, Company, Project, Agent
- **Source Badge**: Shows "Using AI Score", "Using Final Score", or "Using Mixed Scores"
- **Drill-through**: Click metrics to open prefiltered Calls Library

**Note:** Full analytics features are available to Supervisor role. QC access may be limited based on API filter support.

---

## Workflow Examples

### Example 1: Reviewing a New Call

1. **Navigate to Calls Library**
   - Select "Quality Control" profile
   - You'll land on the Calls Library page

2. **Filter Calls**
   - Use filters to find calls you need to review
   - Example: Filter by "Date: Last 7 days" and "Flag: High"

3. **Open Call Details**
   - Click on a call row to open details
   - Review the Summary tab for overview

4. **Review Analysis**
   - Check AI score and section scores
   - Review flags and their severity
   - Read the call summary

5. **Listen to Audio** (if needed)
   - Use audio controls to listen to specific sections
   - Adjust playback speed as needed

6. **Review Transcript**
   - Switch to Transcript tab
   - Check diarized transcript for speaker identification
   - Review raw transcript if needed

7. **Add Feedback** (if needed)
   - Go to Overrides tab
   - Add manual summary with coaching pointers
   - Save feedback

8. **Override Score** (if needed)
   - If AI score is inaccurate, set Final Score
   - Add reason for override
   - Save override

9. **Return to List**
   - Click "Back to Calls" or use browser back
   - Your filters and position are preserved

---

### Example 2: Batch Upload and Review

1. **Upload Files**
   - Click "Upload" button
   - Select multiple MP3 files (up to 5)
   - Select Agent, Company, Project for each
   - Submit upload

2. **Monitor Progress**
   - Watch upload progress indicators
   - Wait for status to change to "Done"

3. **Review Uploaded Calls**
   - New calls appear in Calls Library
   - Filter by date to find your uploads
   - Review each call following Example 1 workflow

---

## Tips and Best Practices

### Efficient Review Process

1. **Use Filters Strategically**
   - Start with date range to focus on recent calls
   - Filter by flag severity to prioritize issues
   - Use agent filter to review specific agent performance

2. **Leverage Score Overrides**
   - Don't hesitate to override when AI score is clearly wrong
   - Document your reasoning in the override reason field
   - This helps supervisors understand your decisions

3. **Provide Actionable Feedback**
   - Be specific in manual summaries
   - Reference exact moments or sections when possible
   - Focus on improvement opportunities

4. **Use Audio Controls Effectively**
   - Adjust playback speed to review faster
   - Use seek to jump to specific sections
   - Listen to flagged sections to verify AI analysis

### Keyboard Shortcuts

- **Tab**: Navigate between interactive elements
- **Enter**: Activate buttons or open call details
- **Escape**: Close dialogs or return to list
- **Arrow Keys**: Navigate table rows (when focused)

---

## Troubleshooting

### Issue: Upload Fails

**Possible Causes:**
- File type not MP3
- File size exceeds limit
- Missing required metadata

**Solutions:**
- Verify file is MP3 format
- Check file size (individual and batch limits)
- Ensure Agent, Company, and Project are selected

---

### Issue: Call Details Not Loading

**Possible Causes:**
- Network error
- Call data not available
- API endpoint issue

**Solutions:**
- Check browser console for errors
- Verify network connection
- Try refreshing the page
- Check if call status is "Failed"

---

### Issue: Feedback Not Saving

**Possible Causes:**
- API endpoint not available
- Network error
- Validation error

**Solutions:**
- Check for error messages
- Verify endpoint is available (may show 501 error)
- Try again after a moment
- Check browser console for details

---

### Issue: Score Override Not Reflecting

**Possible Causes:**
- Override not saved
- Cache not refreshed
- API not returning Final Score

**Solutions:**
- Verify override was saved (check Call Details)
- Refresh the Calls Library page
- Check that Final Score appears in Call Details
- Verify API is returning Final Score field

---

## Access Control

### What You Can Access

- ✅ Calls Library (all calls)
- ✅ Call Details (all calls)
- ✅ Upload functionality
- ✅ Analytics (limited, if API supports)
- ✅ Manual feedback editing
- ✅ Score override functionality

### What You Cannot Access

- ❌ Agent management
- ❌ Team management
- ❌ Company management
- ❌ User/role management
- ❌ Full analytics (Supervisor feature)

---

## Support

If you encounter issues or have questions:

1. Check this user guide for common solutions
2. Review error messages for specific guidance
3. Contact your system administrator
4. Check the browser console for technical details (F12)

---

**Last Updated:** Based on AQUA MVP implementation
**Profile ID:** `qc`
**Backend Role ID:** `6` (Quality Control Analyst)







