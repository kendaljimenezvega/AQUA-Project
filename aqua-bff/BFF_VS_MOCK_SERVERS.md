# BFF Layer vs Mock Servers - Comparison

This document explains what changed when the BFF layer was introduced and how it differs from calling the mock servers directly.

## Architecture Overview

```
Before BFF:
Frontend → JSON Server (port 3001) / .NET API (port 8080/8081)

After BFF:
Frontend → BFF (port 3002) → JSON Server (port 3001) + .NET API (port 8081)
```

## Key Differences

### 1. **Endpoint Path Changes**

#### Reference Data Endpoints

| Mock Server (Direct)                  | BFF Layer                                    | Change                                    |
| ------------------------------------- | -------------------------------------------- | ----------------------------------------- |
| `GET http://localhost:3001/Companies` | `GET http://localhost:3002/api/v1/companies` | ✅ Added `/api/v1` prefix, lowercase path |
| `GET http://localhost:3001/Teams`     | `GET http://localhost:3002/api/v1/teams`     | ✅ Added `/api/v1` prefix, lowercase path |
| `GET http://localhost:3001/Projects`  | `GET http://localhost:3002/api/v1/projects`  | ✅ Added `/api/v1` prefix, lowercase path |
| `GET http://localhost:3001/Agents`    | `GET http://localhost:3002/api/v1/agents`    | ✅ Added `/api/v1` prefix, lowercase path |
| `GET http://localhost:3001/Roles`     | `GET http://localhost:3002/api/v1/roles`     | ✅ Added `/api/v1` prefix, lowercase path |

#### Call Endpoints

| Mock Server (Direct)                                 | BFF Layer                                        | Change                                              |
| ---------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------- |
| `GET http://localhost:3001/Calls?callId=xxx`         | `GET http://localhost:3002/api/v1/calls/:callId` | ✅ **NEW**: Aggregated endpoint with path parameter |
| `GET http://localhost:3001/CallSummary?callId=xxx`   | (Included in `/api/v1/calls/:callId`)            | ✅ **NEW**: Merged into single endpoint             |
| `GET http://localhost:8081/Audios?transactionId=xxx` | (Included in `/api/v1/calls/:callId`)            | ✅ **NEW**: Merged into single endpoint             |

### 2. **Response Format Changes**

#### Reference Data Responses

**Before (Direct from JSON Server):**

```json
[
  {
    "id": "1",
    "name": "Company A"
  },
  {
    "id": "2",
    "name": "Company B"
  }
]
```

**After (BFF Layer):**

```json
{
  "data": [
    {
      "id": "1",
      "name": "Company A"
    },
    {
      "id": "2",
      "name": "Company B"
    }
  ],
  "meta": {
    "count": 2,
    "cached": false
  }
}
```

**Changes:**

- ✅ Wrapped in `{ data, meta }` structure
- ✅ Added `meta.count` - number of items returned
- ✅ Added `meta.cached` - indicates if response came from cache

#### Call Details Response

**Before (Multiple API Calls Required):**

```javascript
// Frontend had to make 3 separate calls:
// 1. GET /Calls?callId=xxx
// 2. GET /CallSummary?callId=xxx
// 3. GET /Audios?transactionId=xxx

// Then manually combine the data
```

**After (Single BFF Call):**

```json
{
  "id": "44505f02-745a-4ad4-9e4b-280ba43ed1ae",
  "transactionId": "731e6393-1e79-4155-aae0-29d16836d8eb",
  "callId": "44505f02-745a-4ad4-9e4b-280ba43ed1ae",
  "status": "done",
  "dateTime": "2024-01-01T00:00:00.000Z",
  "duration": 120,
  "company": {
    "id": "1",
    "name": "Company A"
  },
  "project": {
    "id": "1",
    "name": "Project BASE"
  },
  "agent": {
    "id": "1",
    "name": "Sean Cox",
    "email": "redacted@example.com"
  },
  "summary": "Call summary text",
  "scores": {
    "aiScore": 85,
    "finalScore": 90,
    "isOverridden": true,
    "sections": [...]
  },
  "flags": [...],
  "transcripts": {
    "diarized": [...],
    "raw": "Full transcription..."
  },
  "sentiment": {
    "overall": 75,
    "timeline": [...]
  },
  "audioUrl": "base64-encoded-audio",
  "qcFeedback": {...}
}
```

**Changes:**

- ✅ **Single endpoint** instead of 3 separate calls
- ✅ **Aggregated data** from JSON Server + .NET API
- ✅ **Enriched with reference data** (company, project, agent names)
- ✅ **Transformed structure** - normalized field names and formats
- ✅ **Calculated fields** - scores, flags, sentiment timeline
- ✅ **Audio included** - base64 audio from .NET API

### 3. **New Features Added by BFF**

#### Caching

- ✅ **5-minute TTL cache** for reference data (companies, teams, projects, agents, roles)
- ✅ Reduces load on JSON Server
- ✅ Faster response times for frequently accessed data

#### Data Aggregation

- ✅ **Multi-source aggregation** - combines data from JSON Server and .NET API
- ✅ **Reference data enrichment** - automatically resolves company/project/agent IDs to names
- ✅ **Data transformation** - normalizes different schemas into consistent format

#### Error Handling

- ✅ **Unified error responses** - consistent error format across all endpoints
- ✅ **Graceful degradation** - if one data source fails, still returns partial data
- ✅ **Detailed logging** - structured logging with Pino

#### Validation

- ✅ **Request validation** - Zod schemas validate path/query parameters
- ✅ **Type safety** - TypeScript types ensure response consistency

### 4. **Endpoints NOT Exposed by BFF**

The BFF currently **does NOT expose** these endpoints (frontend must call mock servers directly if needed):

- `GET /Users` - Users endpoint
- `GET /Profiles` - Profiles endpoint
- `GET /Notifications` - Notifications endpoint
- `GET /Configurations` - Configurations endpoint
- `POST /IngestAudio` - Audio ingestion (still calls .NET API directly)
- `GET /Calls` (with filters) - List calls endpoint (only single call by ID is exposed)
- `GET /CallSummary` (with filters) - List call summaries endpoint

**Note:** These can be added to the BFF if needed in the future.

### 5. **Port Changes**

| Service     | Before           | After                 |
| ----------- | ---------------- | --------------------- |
| Frontend    | `5173`           | `5173` (unchanged)    |
| JSON Server | `3001`           | `3001` (unchanged)    |
| .NET API    | `8080` or `8081` | `8081` (standardized) |
| **BFF**     | ❌ **N/A**       | ✅ **3002** (NEW)     |

### 6. **Example: Getting Call Details**

#### Before BFF (Frontend Code):

```typescript
// Frontend had to make multiple calls
const [call, callSummary, audio] = await Promise.all([
  fetch("http://localhost:3001/Calls?callId=xxx"),
  fetch("http://localhost:3001/CallSummary?callId=xxx"),
  fetch("http://localhost:8081/Audios?transactionId=xxx"),
]);

// Then manually combine and transform the data
const combined = {
  ...call,
  summary: callSummary,
  audio: audio.audio,
};
```

#### After BFF (Frontend Code):

```typescript
// Single call to BFF
const callDetails = await fetch("http://localhost:3002/api/v1/calls/xxx");
const data = await callDetails.json();
// Data is already aggregated, transformed, and enriched!
```

## Summary

### What Changed:

1. ✅ **New API prefix** - All endpoints now use `/api/v1/` prefix
2. ✅ **Lowercase paths** - Paths are lowercase (RESTful convention)
3. ✅ **Response wrapping** - Reference data wrapped in `{ data, meta }` structure
4. ✅ **Aggregated endpoints** - Call details endpoint combines multiple sources
5. ✅ **Caching layer** - 5-minute cache for reference data
6. ✅ **Data enrichment** - Automatic resolution of IDs to names
7. ✅ **Data transformation** - Normalized response formats

### What Stayed the Same:

- ✅ Mock servers still run on same ports
- ✅ Mock server endpoints still work directly (for testing)
- ✅ Data schemas in mock servers unchanged
- ✅ Frontend can still call mock servers directly if needed

### Benefits:

- 🚀 **Reduced frontend complexity** - Single call instead of multiple
- 🚀 **Better performance** - Caching reduces backend load
- 🚀 **Consistent API** - Unified response formats
- 🚀 **Better error handling** - Centralized error management
- 🚀 **Type safety** - TypeScript types for all responses







