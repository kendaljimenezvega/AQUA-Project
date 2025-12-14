# AQUA User Guide: Customer Support Agent (CSA)

## Overview

The **Customer Support Agent (CSA)** profile is designed for customer support agents to review their own call performance, understand quality scores, and learn from QC feedback and coaching pointers.

**Default Landing Page:** Calls Library (`/calls`)

---

## Key Capabilities

### ✅ What You Can Do

- **View Your Calls**: Access calls you've handled (if API supports self-scope filtering)
- **Review Call Analysis**: View comprehensive call details including:
  - AI-generated summary and scores
  - Section-by-section scores
  - Flags with severity levels
  - Full transcripts (diarized and raw)
  - Audio playback controls
- **Read QC Feedback**: View coaching pointers and manual summaries from QC analysts
- **Understand Scores**: See both AI scores and Final scores (if QC has overridden)

### ❌ What You Cannot Do

- Upload audio files (QC and Supervisor only)
- Edit or add feedback (read-only access)
- Override scores (QC only)
- Access Analytics/Statistics (Supervisor feature)
- View other agents' calls (only your own)
- Manage agents, teams, or companies (Tenant Admin only)

---

## Getting Started

### 1. Selecting Your Profile

1. When you first open AQUA, you'll see the **Role Picker** screen
2. Select **"Customer Support Agent"** from the available profiles
3. You'll be automatically routed to the **Calls Library** page
4. If the API supports self-scope filtering, the list will be prefiltered to show only your calls

### 2. Switching Profiles

- Click the **Role Selector** in the top navigation bar
- Choose a different profile to switch views
- Note: Switching profiles will reset your current session context

**Note:** If the API does not support self-scope filtering, the CSA profile may be hidden or show all calls (depending on implementation).

---

## Main Features

### 📋 Calls Library (My Calls)

**Location:** Main navigation → "Calls"

**Overview:**

The Calls Library displays your calls in a sortable, filterable table. This is your primary workspace for reviewing your performance.

**Columns:**

- **Date/Time**: Call timestamp (UTC or tenant timezone)
- **Company**: Associated company
- **Project**: Associated project
- **Agent**: Your name (should match your profile)
- **Flags**: Visual indicator (🟢 Green / 🟡 Yellow / 🔴 Red) showing call flag severity
- **AI Score**: AI-generated quality score (0-100)
- **Final Score**: QC override score (if QC has set one)
- **Duration**: Call length
- **Actions**: Play button and "Review transcription" link

**Filtering:**

Available filters:
- **Company**: Filter by company name
- **Project**: Filter by project
- **Date Range**: Filter by date (from/to)
- **Flag**: Filter by flag severity (High/Medium/Low)

**Note:** Agent filter may not be available since you only see your own calls.

**Sorting:**

Sort by:
- **Score**: Ascending/Descending (uses Final Score if available, otherwise AI Score)
- **Date**: Newest/Oldest first
- **Flag**: High to Low / Low to High
- **Company**: A→Z / Z→A
- **Project**: A→Z / Z→A

**Score Display:**

- If QC has set a **Final Score**: Both AI Score and Final Score are shown
- If no Final Score: Only AI Score is shown
- Sorting uses **Final Score** when present, otherwise **AI Score**
- A small badge shows "Source: Final" or "Source: AI" per row

**Row Expansion:**

- Click the **Play** button to expand a row and show audio controls
- The row expands to show:
  - Audio scrub bar with current time and total duration
  - Play/Pause toggle
  - Playback speed control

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

**Note:** The "Overrides" tab is not accessible for CSA role. You cannot edit scores or add feedback.

**Key Information Displayed:**

**Scores:**
- **AI Score**: AI-generated quality score
- **Final Score**: QC override score (if set)
- **Override Indicator**: Shows when Final Score differs from AI Score
- **Section Scores**: Breakdown by quality dimensions (e.g., Greeting, Problem Resolution, Closing)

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
- **Visibility**: This feedback is visible to help you understand:
  - What went well in the call
  - Areas for improvement
  - Specific coaching recommendations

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

### Example 1: Reviewing Your Recent Calls

1. **Navigate to Calls Library**
   - Select "Customer Support Agent" profile
   - You'll land on the Calls Library page
   - List shows your calls (if API supports self-scope)

2. **Filter Recent Calls**
   - Use date filter: "Last 7 days" or "Last month"
   - Sort by Date: Newest first

3. **Identify Calls Needing Attention**
   - Look for Red flags (🔴) - these need immediate review
   - Check for low scores (< 75%)
   - Sort by Flag severity to prioritize

4. **Open Call Details**
   - Click on a call row to open details
   - Review the Summary tab

5. **Review Your Performance**
   - Check AI score and section scores
   - Review flags and understand why they were raised
   - Read the call summary to understand AI analysis

6. **Read QC Feedback** (if available)
   - Look for "QC Feedback" section
   - Read coaching pointers
   - Note specific areas for improvement

7. **Listen to Audio** (if needed)
   - Use audio controls to listen to specific sections
   - Focus on sections mentioned in QC feedback
   - Adjust playback speed as needed

8. **Review Transcript**
   - Switch to Transcript tab
   - Review your conversation with the customer
   - Compare with QC feedback to understand improvements

9. **Apply Learnings**
   - Take notes on areas to improve
   - Apply coaching pointers to future calls
   - Focus on sections with low scores

10. **Return to List**
    - Click "Back to Calls" or use browser back
    - Your filters and position are preserved
    - Continue reviewing other calls

---

### Example 2: Understanding a Low Score

1. **Find Low-Scoring Calls**
   - Filter or sort by Score (ascending)
   - Identify calls with scores < 75%

2. **Open Call Details**
   - Click on the low-scoring call

3. **Review Section Scores**
   - Check which sections scored low
   - Common areas: Greeting, Problem Resolution, Closing, Empathy

4. **Check Flags**
   - Review Red and Yellow flags
   - Understand what triggered each flag
   - Read flag descriptions

5. **Read QC Feedback** (if available)
   - QC may have provided specific guidance
   - Look for actionable coaching pointers
   - Note patterns in feedback

6. **Listen to Problematic Sections**
   - Use audio controls to listen to flagged moments
   - Compare with transcript
   - Understand what could be improved

7. **Review Transcript**
   - Read the full conversation
   - Identify moments that led to low scores
   - Compare with best practices

---

### Example 3: Learning from High Scores

1. **Find High-Scoring Calls**
   - Sort by Score (descending)
   - Identify calls with scores > 90%

2. **Review What Went Well**
   - Check section scores - all should be high
   - Review flags - should be Green or minimal
   - Read call summary for positive highlights

3. **Read QC Feedback** (if available)
   - QC may highlight what you did well
   - Note positive reinforcement
   - Identify best practices to repeat

4. **Listen to Strong Sections**
   - Use audio to review your best moments
   - Understand what made these calls successful
   - Apply these techniques to future calls

---

## Tips and Best Practices

### Maximizing Your Learning

1. **Review Regularly**
   - Check your calls weekly or after each shift
   - Don't wait for low scores to review
   - Proactive review helps prevent issues

2. **Focus on QC Feedback**
   - QC feedback is specifically written for you
   - Read it carefully and take notes
   - Ask your supervisor if you need clarification

3. **Understand Flags**
   - Red flags indicate critical issues
   - Yellow flags show areas for improvement
   - Green flags confirm good performance
   - Use flags to prioritize your review

4. **Compare Scores**
   - Compare AI Score vs Final Score
   - If QC overrode the score, understand why
   - Learn from score differences

5. **Use Audio Effectively**
   - Listen to your actual performance
   - Compare what you remember vs what happened
   - Focus on sections with low scores or flags

6. **Review Transcripts**
   - Read the full conversation
   - Identify patterns in your communication
   - Note areas where you excel or struggle

### Understanding Scores

**AI Score:**
- Generated automatically by AI analysis
- Based on multiple quality dimensions
- May not capture all nuances

**Final Score:**
- Set by QC analyst after manual review
- Supersedes AI Score when present
- Reflects human judgment and context

**Section Scores:**
- Breakdown by quality dimensions
- Helps identify specific areas to improve
- Examples: Greeting, Problem Resolution, Empathy, Closing

### Working with Flags

**Red Flags (High Severity):**
- Require immediate attention
- Indicate critical issues
- May require supervisor review

**Yellow Flags (Medium Severity):**
- Show areas for improvement
- Not critical but should be addressed
- Focus on these in future calls

**Green Flags (Low/No Severity):**
- Confirm good performance
- No issues detected
- Maintain these standards

---

## Troubleshooting

### Issue: No Calls Showing

**Possible Causes:**
- API doesn't support self-scope filtering
- No calls assigned to your agent profile
- Date filter excludes your calls

**Solutions:**
- Check date range filter
- Verify your agent profile is correct
- Contact supervisor if API doesn't support self-scope

---

### Issue: Can't See QC Feedback

**Possible Causes:**
- QC hasn't added feedback yet
- Feedback not saved
- Display issue

**Solutions:**
- Check if call has been reviewed by QC
- Refresh the page
- Contact QC or supervisor if feedback should be present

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

### Issue: Audio Not Playing

**Possible Causes:**
- Audio file not available
- Browser compatibility issue
- Network error

**Solutions:**
- Check if audio URL is accessible
- Try a different browser
- Check network connection
- Verify audio file exists

---

## Access Control

### What You Can Access

- ✅ Calls Library (your calls only, if API supports)
- ✅ Call Details (read-only, your calls only)
- ✅ Audio playback
- ✅ Transcripts (read-only)
- ✅ QC feedback (read-only)

### What You Cannot Access

- ❌ Upload functionality
- ❌ Analytics/Statistics
- ❌ Other agents' calls
- ❌ Editing scores or feedback
- ❌ Agent/team/company management
- ❌ User/role management

---

## Frequently Asked Questions

### Q: Why can't I see all calls?

**A:** As a Customer Support Agent, you can only see calls you've handled. This is a privacy and security feature. If you need to see other calls, you would need Supervisor or QC access.

### Q: Can I respond to QC feedback?

**A:** In the MVP, QC feedback is read-only. You cannot add responses or comments. If you have questions about feedback, contact your supervisor or the QC analyst directly.

### Q: What if I disagree with a score?

**A:** If you disagree with a score, discuss it with your supervisor. They can review the call and provide guidance. QC analysts can override AI scores if needed.

### Q: How often should I review my calls?

**A:** It's recommended to review your calls regularly - weekly or after each shift. Focus on calls with flags or low scores, but also review high-scoring calls to understand what went well.

### Q: Can I download my call data?

**A:** In the MVP, there's no export functionality for individual agents. If you need call data, contact your supervisor.

---

## Support

If you encounter issues or have questions:

1. Check this user guide for common solutions
2. Review error messages for specific guidance
3. Contact your supervisor
4. Contact the QC team for feedback questions
5. Check the browser console for technical details (F12)

---

**Last Updated:** Based on AQUA MVP implementation
**Profile ID:** `csa`
**Backend Role ID:** `5` (Customer Support Agent)







