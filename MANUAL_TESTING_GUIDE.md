# Manual Testing Guide - Priority 1 Fixes

This guide provides step-by-step instructions for manually testing the fixes implemented for Priority 1 critical gaps.

## Prerequisites

1. **Start the application**:

   ```bash
   docker-compose up
   ```

   Or if running separately:

   ```bash
   # Terminal 1: Start BFF
   cd aqua-bff && npm run dev

   # Terminal 2: Start Frontend
   npm run dev
   ```

2. **Open browser**:

   - Navigate to `http://localhost:5173`
   - Open browser DevTools (F12) and go to Console tab

3. **Select a role**:
   - Choose "Quality Control" or "Supervisor" role (these have access to Statistics)

---

## Test 1: Statistics Score Source Detection

### Objective

Verify that statistics correctly detect and use Final scores when overrides exist.

### Steps

#### Step 1: Check Current Statistics (Before Override)

1. Navigate to **Analytics/Statistics** page
2. Note the **source badge** in the Summary KPIs section
   - Should show "Using AI Score" (if no overrides exist)
3. Note the **average score** value

#### Step 2: Create a Score Override

1. Navigate to **Calls Library**
2. Click on any call to open **Call Details**
3. Go to the **Overrides** tab
4. In the "Score Override" section:
   - Enter a Final score (e.g., 85 if AI score is different)
   - Optionally add a reason
   - Click **Save** or **Override Score**
5. Verify the override is saved (you should see a success message)
6. Note the call ID for reference

#### Step 3: Verify Statistics Detects Final Score

1. Navigate back to **Analytics/Statistics** page
2. **Refresh the page** (F5) to reload statistics
3. Check the **source badge** in Summary KPIs:
   - ✅ **Expected**: Should show "Using Final Score" or "Using Mixed Scores"
   - ❌ **If still shows "Using AI Score"**: The fix may not be working

#### Step 4: Verify Aggregations Use Final Score

1. Check the **Average Score** in Summary KPIs
2. Verify it reflects the Final score override you created
3. Check other widgets (by Agent, by Company, Trend by Date)
4. Verify all aggregations use Final scores when present

#### Step 5: Test Mixed Scenario

1. Create **another score override** on a different call with a different Final score
2. Navigate to Statistics
3. Check source badge:
   - ✅ **Expected**: Should show "Using Mixed Scores" (if some calls have Final, some don't)

### Expected Results

✅ **Success Indicators**:

- Source badge shows "Using Final Score" when all calls use Final scores
- Source badge shows "Using Mixed Scores" when some calls have Final, some don't
- Average scores reflect Final score values
- All aggregations (by Agent, by Company, Trend) use Final scores

❌ **Failure Indicators**:

- Source badge always shows "Using AI Score" even after creating overrides
- Average scores don't reflect Final score overrides
- Statistics don't update after creating overrides

### Troubleshooting

**If source badge doesn't update**:

1. Check browser console for errors
2. Verify the score override was actually saved (check Call Details)
3. Verify the BFF is running and accessible
4. Check BFF logs for errors fetching Call objects

**If statistics show wrong scores**:

1. Verify Call objects are being fetched (check BFF logs)
2. Check that `finalScore` field exists in Call object after override
3. Verify `calculateAiScore()` is working correctly

---

## Test 2: Performance Monitoring

### Objective

Verify that performance monitoring is working and can demonstrate NFR1 compliance.

### Steps

#### Step 1: Enable Console Logging

1. Open browser DevTools (F12)
2. Go to **Console** tab
3. Clear console (right-click → Clear console)

#### Step 2: Test Calls Library Load Time

1. Navigate to **Calls Library** page
2. Watch the console for performance logs:
   - Look for: `[Performance] calls-library navigation: XXXms`
   - ✅ **Expected**: Should be < 2000ms (2.0 seconds)
3. Note the time logged

#### Step 3: Test Filter Change Performance

1. In Calls Library, change a filter (e.g., select a Company)
2. Watch the console for:
   - `[Performance] Filter change: XXXms`
   - ✅ **Expected**: Should be < 1000ms (1.0 second)
3. Note the time logged

#### Step 4: Test Pagination Performance

1. Click on page 2 (or next page) in pagination
2. Watch console for filter change timing
3. ✅ **Expected**: Should be < 1000ms

#### Step 5: Check Performance API Marks

1. In DevTools, go to **Performance** tab
2. Click **Record** (circle icon)
3. Navigate to Calls Library
4. Stop recording
5. Look for performance marks:
   - `nav-start-calls-library`
   - `nav-end-calls-library`
   - `filter-start`
   - `filter-end`
6. Check the timeline for load times

### Expected Results

✅ **Success Indicators**:

- Console shows performance logs with timings
- Calls Library load time < 2000ms
- Filter changes < 1000ms
- Performance marks visible in Performance tab

❌ **Failure Indicators**:

- No performance logs in console
- Performance marks not appearing
- Times exceed targets (may indicate network issues)

### Troubleshooting

**If no performance logs appear**:

1. Verify `usePerformanceMonitor` hook is enabled
2. Check that console logging is enabled in hook options
3. Verify browser supports Performance API

**If times exceed targets**:

1. Check network conditions (may be slower than assumed)
2. Verify BFF is responding quickly
3. Check for slow API responses in Network tab

---

## Test 3: Performance Documentation

### Objective

Verify that performance documentation exists and is accessible.

### Steps

1. **Check documentation exists**:

   - Open `docs/PERFORMANCE.md` in your editor
   - Verify it contains:
     - NFR1 requirements
     - Performance targets
     - Implementation details
     - Compliance summary

2. **Reference during demo**:
   - Can be shown to judges to demonstrate NFR1 awareness
   - Explains performance characteristics
   - Documents network assumptions

---

## Quick Test Checklist

### Statistics Score Source ✅

- [ ] Create a score override on a call
- [ ] Navigate to Statistics page
- [ ] Verify source badge shows "Using Final Score" or "Using Mixed Scores"
- [ ] Verify average score reflects Final score
- [ ] Check aggregations (by Agent, by Company) use Final scores

### Performance Monitoring ✅

- [ ] Open browser console
- [ ] Navigate to Calls Library
- [ ] Verify performance log appears: `[Performance] calls-library navigation: XXXms`
- [ ] Change a filter
- [ ] Verify filter change log appears: `[Performance] Filter change: XXXms`
- [ ] Check times are within targets (< 2000ms for load, < 1000ms for filters)

### Performance Documentation ✅

- [ ] Verify `docs/PERFORMANCE.md` exists
- [ ] Review content for completeness
- [ ] Note it can be referenced during demo

---

## Advanced Testing

### Test Statistics with Multiple Scenarios

1. **All AI Scores**:

   - Don't create any overrides
   - Check Statistics → Should show "Using AI Score"

2. **All Final Scores**:

   - Create overrides on all visible calls
   - Check Statistics → Should show "Using Final Score"

3. **Mixed Scores**:
   - Create overrides on some calls, leave others as-is
   - Check Statistics → Should show "Using Mixed Scores"

### Test Performance Under Different Conditions

1. **Slow Network** (using DevTools):

   - Open DevTools → Network tab
   - Set throttling to "Slow 3G"
   - Test Calls Library load time
   - Note: May exceed targets under slow network (expected per NFR1)

2. **Normal Network**:
   - Use "No throttling" or "Fast 3G"
   - Verify targets are met

---

## Expected Console Output

When testing performance monitoring, you should see logs like:

```
[Performance] calls-library navigation: 450ms
[Performance] Filter change: 180ms
[Performance] Metrics summary: {
  callsLibraryLoadTime: 450,
  filterChangeTime: 180
}
```

---

## Verification Commands

### Check Statistics Service Code

```bash
# Verify the fix is in place
grep -n "calculateScoresWithSource" aqua-bff/src/services/statistics.service.ts
grep -n "finalScore" aqua-bff/src/services/statistics.service.ts
```

### Check Performance Hook

```bash
# Verify hook exists
ls -la src/hooks/usePerformanceMonitor.ts

# Check it's imported in CallLibrary
grep -n "usePerformanceMonitor" src/features/calls/components/CallLibrary.tsx
```

### Check Performance Documentation

```bash
# Verify documentation exists
ls -la docs/PERFORMANCE.md
```

---

## Common Issues and Solutions

### Issue: Statistics still shows "Using AI Score" after override

**Possible Causes**:

1. Call objects not being fetched
2. `finalScore` field not present in Call object
3. BFF error when fetching calls

**Solutions**:

1. Check BFF logs for errors
2. Verify score override was saved (check Call Details)
3. Verify Call object has `finalScore` field after override
4. Check browser Network tab for API calls

### Issue: No performance logs in console

**Possible Causes**:

1. Hook not enabled
2. Console logging disabled
3. Browser doesn't support Performance API

**Solutions**:

1. Verify `enabled: true` and `logToConsole: true` in hook options
2. Check browser console for any errors
3. Try a different browser (Chrome recommended)

### Issue: Performance times exceed targets

**Possible Causes**:

1. Slow network connection
2. BFF responding slowly
3. Large dataset

**Solutions**:

1. Check network conditions (should be < 120ms latency per NFR1)
2. Verify BFF is running and healthy
3. Check number of calls being loaded (pagination should limit to 20)

---

## Success Criteria

✅ **All tests pass if**:

1. Statistics source badge correctly shows Final/Mixed scores
2. Performance logs appear in console
3. Performance times meet targets (< 2000ms load, < 1000ms filters)
4. Performance documentation exists and is complete

---

## Demo Script

For the hackathon demo, you can follow this script:

1. **Show Statistics (Before)**:

   - "Here's our Statistics page showing current metrics using AI scores"

2. **Create Override**:

   - "Let me create a Final score override on this call"
   - Navigate to Call Details → Overrides → Set Final score → Save

3. **Show Statistics (After)**:

   - "Now when we refresh Statistics, you can see the source badge has updated to 'Using Final Score'"
   - "Notice how the average score now reflects the Final score override"

4. **Show Performance**:
   - "We've also implemented performance monitoring"
   - Open console: "You can see performance logs showing load times"
   - "Calls Library loads in under 2 seconds, meeting our NFR1 target"
   - Reference `docs/PERFORMANCE.md`: "We've documented our performance characteristics here"

---

**Last Updated**: Generated during Priority 1 fixes implementation
**Status**: Ready for Manual Testing






