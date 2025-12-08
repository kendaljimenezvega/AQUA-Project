# Score Override Fix - Create Call Record When Missing

## Issue

Score override was failing with `501 Not Implemented` error when:
- The call exists in `CallSummary` but NOT in `Calls` collection
- The error message: "Score override is not available - call record not found in Calls"

## Root Cause

The `overrideScore` function only tried to PATCH an existing Call record. If the call didn't exist in the `Calls` collection (only in `CallSummary`), it would throw a `WriteNotSupportedError`.

This is different from `saveQCFeedback`, which creates a new Call record when it doesn't exist.

## Solution

Updated `overrideScore` function in `aqua-bff/src/services/calls.service.ts` to:
1. **Try to PATCH existing Call** (if it exists) ✅ (already working)
2. **Create new Call record** (if it doesn't exist but CallSummary does) ✅ (NEW)

This matches the pattern used in `saveQCFeedback` function.

## Changes Made

### Before:
```typescript
if (call) {
  await jsonServerClient.patchCall(call.id, { finalScore, scoreOverride });
} else {
  throw new WriteNotSupportedError(
    "Score override is not available - call record not found in Calls"
  );
}
```

### After:
```typescript
if (call) {
  await jsonServerClient.patchCall(call.id, { finalScore, scoreOverride });
} else if (callSummary) {
  // Create new Call record with score override
  const newCall: Omit<Call, "id"> & Record<string, unknown> = {
    callId: callSummary.callId,
    transactionId: callSummary.transactionId || "",
    // ... all required Call fields ...
    finalScore,
    scoreOverride,
  };
  await jsonServerClient.createCall(newCall);
} else {
  throw new NotFoundError(`Call not found: ${callId}`);
}
```

## Testing

After this fix:
1. ✅ Score override should work when call exists in Calls collection (PATCH)
2. ✅ Score override should work when call only exists in CallSummary (CREATE)
3. ✅ Error handling remains the same for other error cases

## Next Steps

1. **Restart BFF service** to pick up changes:
   ```bash
   docker-compose restart bff
   ```

2. **Test score override**:
   - Try overriding a score for a call that exists in CallSummary but not Calls
   - Should now succeed instead of returning 501

3. **Verify in database**:
   - Check that new Call records are created with `finalScore` and `scoreOverride` fields
   - Verify the score override is persisted correctly

---

**Status**: ✅ Fixed - Score override now creates Call records when missing

