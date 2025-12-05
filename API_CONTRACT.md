# Frozen API Contract - Do Not Modify During Hackathon

**IMPORTANT:** This document defines the **FROZEN** API contract for the AQUA MVP hackathon. All endpoints, request/response schemas, and HTTP status codes listed here are **FIXED** and must not be changed during the hackathon period.

## Overview

The AQUA MVP uses a Backend-for-Frontend (BFF) architecture running on port 3002. The BFF proxies requests to either:

- **JSON Server** (port 3001) - Primary mock data source
- **.NET Mock API** (port 8081) - Legacy endpoints and audio data

All frontend requests must go through the BFF. Direct access to JSON Server or .NET API is not allowed.

## Environment Configuration

The API base URL is configured via environment variable:

- `VITE_API_BASE_URL` - Defaults to `http://localhost:3002` if not set
- `VITE_API_PROVIDER` - Optional: `json-server` or `dotnet` (default: `json-server`)

## Endpoints

### Health Check

#### GET /health

**Status:** FROZEN
**Description:** Health check endpoint with dependency status

**Response Schema:**

```json
{
  "status": "ok" | "degraded",
  "timestamp": "ISO 8601 date string",
  "version": "1.0.0",
  "dependencies": {
    "jsonServer": "ok" | "degraded" | "down",
    "mockApi": "ok" | "degraded" | "down"
  }
}
```

**Status Codes:**

- `200` - Service healthy
- `503` - Service degraded (dependencies unavailable)

---

### Calls

#### GET /api/v1/calls

**Status:** FROZEN
**Description:** Get calls list with optional filters

**Query Parameters:**

- `companyId` (number, optional) - Filter by company ID
- `projectId` (number, optional) - Filter by project ID
- `agentId` (string, optional) - Filter by agent ID
- `dateFrom` (string, optional) - Start date (ISO 8601)
- `dateTo` (string, optional) - End date (ISO 8601)
- `flagged` (string, optional) - Filter by flag level: `high`, `medium`, `low`
- `page` (number, optional) - Page number (default: 1)
- `pageSize` (number, optional) - Items per page (default: 20)
- `sortBy` (string, optional) - Sort field: `dateTime`, `score`, `flag`, `company`, `project`, `agent`
- `sortOrder` (string, optional) - Sort direction: `asc`, `desc`

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "callId": "string",
      "transactionId": "string",
      "agentName": "string",
      "processDate": "ISO 8601 date string",
      "scores": {
        "aiScore": "number",
        "finalScore": "number",
        "confidence": "number"
      },
      "anomaly": {
        "flag": "Green" | "Yellow" | "Red",
        "justification": ["string"]
      },
      "flags": [
        {
          "code": "string",
          "description": "string",
          "severity": "high" | "medium" | "low"
        }
      ]
    }
  ],
  "meta": {
    "count": "number",
    "page": "number",
    "pageSize": "number",
    "totalPages": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `500` - Internal server error

---

#### GET /api/v1/calls/:callId

**Status:** FROZEN
**Description:** Get call details by callId

**Path Parameters:**

- `callId` (string, required) - Call identifier

**Response Schema:**

```json
{
  "data": {
    "id": "string",
    "callId": "string",
    "transactionId": "string",
    "agentName": "string",
    "processDate": "ISO 8601 date string",
    "audio": "string (URL)",
    "scores": {
      "aiScore": "number",
      "finalScore": "number",
      "confidence": "number"
    },
    "scoreCard": {
      "groups": [
        {
          "groupId": "number",
          "groupName": "string",
          "questions": [
            {
              "questionId": "number",
              "question": "string",
              "score": "number",
              "maxPoint": "number"
            }
          ]
        }
      ]
    },
    "transcription": {
      "transcriptionText": "string",
      "diarization": [
        {
          "turnIndex": "number",
          "speaker": "string",
          "text": "string",
          "sentiment": "string"
        }
      ]
    },
    "sentimentAnalisys": {
      "summary": "string",
      "sentiment": [
        {
          "type": "string",
          "value": "number"
        }
      ]
    },
    "anomaly": {
      "flag": "Green" | "Yellow" | "Red",
      "justification": ["string"]
    },
    "flags": [
      {
        "code": "string",
        "description": "string",
        "severity": "high" | "medium" | "low"
      }
    ],
    "qcFeedback": {
      "summary": "string",
      "lastUpdatedBy": "string",
      "lastUpdatedAt": "ISO 8601 date string"
    }
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `404` - Call not found
- `500` - Internal server error

---

#### GET /api/v1/calls/:callId/audio

**Status:** FROZEN
**Description:** Stream/proxy audio file for a call (supports HTTP Range requests)

**Path Parameters:**

- `callId` (string, required) - Call identifier

**Headers:**

- `Range` (optional) - HTTP Range header for partial content requests

**Response:**

- Content-Type: `audio/mpeg`
- Binary audio data

**Status Codes:**

- `200` - Full audio content
- `206` - Partial content (Range request)
- `404` - Call or audio not found
- `416` - Range not satisfiable
- `500` - Internal server error

---

#### POST /api/v1/calls/:callId/feedback

**Status:** FROZEN
**Description:** Save QC feedback for a call (Quality Control role only)

**Path Parameters:**

- `callId` (string, required) - Call identifier

**Headers:**

- `x-user-id` (required) - User ID
- `x-role-id` (required) - Role ID (must be "Quality Control")

**Request Body:**

```json
{
  "summary": "string (max 2000 characters)"
}
```

**Response Schema:**

```json
{
  "success": true,
  "data": {
    "summary": "string",
    "savedBy": "string",
    "savedAt": "ISO 8601 date string"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not Quality Control role)
- `404` - Call not found
- `500` - Internal server error
- `501` - Write not supported (if endpoint unavailable)

---

#### PUT /api/v1/calls/:callId/score

**Status:** FROZEN
**Description:** Override AI score with final score (Quality Control role only)

**Path Parameters:**

- `callId` (string, required) - Call identifier

**Headers:**

- `x-user-id` (required) - User ID
- `x-role-id` (required) - Role ID (must be "Quality Control")

**Request Body:**

```json
{
  "finalScore": "number (0-100)",
  "reason": "string (max 500 characters, optional)"
}
```

**Response Schema:**

```json
{
  "success": true,
  "data": {
    "aiScore": "number",
    "finalScore": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not Quality Control role)
- `404` - Call not found
- `500` - Internal server error
- `501` - Write not supported (if endpoint unavailable)

---

### Reference Data

#### GET /api/v1/companies

**Status:** FROZEN
**Description:** Get all companies

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

#### GET /api/v1/projects

**Status:** FROZEN
**Description:** Get all projects

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string",
      "companyId": "number"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

#### GET /api/v1/teams

**Status:** FROZEN
**Description:** Get all teams

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

#### GET /api/v1/agents

**Status:** FROZEN
**Description:** Get all agents

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "name": "string",
      "teamId": "number",
      "companyId": "number"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

#### GET /api/v1/roles

**Status:** FROZEN
**Description:** Get all roles

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

### Statistics

#### GET /api/v1/statistics

**Status:** FROZEN
**Description:** Get aggregated statistics with optional filters

**Query Parameters:**

- `dateFrom` (string, optional) - Start date (ISO 8601)
- `dateTo` (string, optional) - End date (ISO 8601)
- `companyId` (string, optional) - Filter by company ID
- `projectId` (string, optional) - Filter by project ID
- `agentId` (string, optional) - Filter by agent ID

**Response Schema:**

```json
{
  "totalCalls": "number",
  "flaggedCalls": "number",
  "averageScore": "number",
  "flagDistribution": {
    "high": "number",
    "medium": "number",
    "low": "number"
  },
  "scoreDistribution": {
    "excellent": "number",
    "good": "number",
    "needsImprovement": "number",
    "poor": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `500` - Internal server error

---

#### GET /api/v1/statistics/drillthrough

**Status:** FROZEN
**Description:** Get calls list based on statistics filter context + drill-down selection

**Query Parameters:**

- `dateFrom` (string, optional) - Start date (ISO 8601)
- `dateTo` (string, optional) - End date (ISO 8601)
- `companyId` (string, optional) - Filter by company ID
- `projectId` (string, optional) - Filter by project ID
- `agentId` (string, optional) - Filter by agent ID
- `flagLevel` (string, optional) - Filter by flag level: `high`, `medium`, `low`
- `issueType` (string, optional) - Filter by issue type
- `scoreRange` (string, optional) - Filter by score range: `excellent`, `good`, `needsImprovement`, `poor`

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "callId": "string",
      "agentName": "string",
      "processDate": "ISO 8601 date string",
      "scores": {
        "finalScore": "number"
      },
      "anomaly": {
        "flag": "Green" | "Yellow" | "Red"
      }
    }
  ],
  "meta": {
    "count": "number",
    "page": "number",
    "pageSize": "number",
    "totalPages": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `500` - Internal server error

---

### Uploads

#### POST /api/v1/uploads

**Status:** FROZEN
**Description:** Upload audio files with metadata

**Content-Type:** `multipart/form-data`

**Form Fields:**

- `audioFiles` (File[], required) - MP3 audio files (multiple allowed)
- `agentId` (string, required) - Agent ID
- `companyId` (string, required) - Company ID
- `projectId` (string, required) - Project ID

**Response Schema:**

```json
{
  "transactionId": "string",
  "files": [
    {
      "fileName": "string",
      "fileSize": "number",
      "status": "success" | "error",
      "error": "string (if status is error)"
    }
  ],
  "uploadedAt": "ISO 8601 date string"
}
```

**Status Codes:**

- `201` - Success
- `400` - Validation error (invalid file type, missing metadata, file too large)
- `500` - Internal server error

---

#### GET /api/v1/uploads/:transactionId

**Status:** FROZEN
**Description:** Get upload status by transaction ID

**Path Parameters:**

- `transactionId` (string, required) - Transaction identifier

**Response Schema:**

```json
{
  "transactionId": "string",
  "status": "processing" | "completed" | "failed",
  "files": [
    {
      "fileName": "string",
      "status": "success" | "error",
      "error": "string (if status is error)"
    }
  ],
  "uploadedAt": "ISO 8601 date string"
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `404` - Transaction not found
- `500` - Internal server error

---

### Authentication & Authorization

#### GET /api/v1/auth/roles

**Status:** FROZEN
**Description:** Get available roles from JSON Server

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

#### POST /api/v1/auth/select-role

**Status:** FROZEN
**Description:** Mock "login" - validates role exists and returns session info

**Request Body:**

```json
{
  "roleId": "string (required)",
  "userId": "string (required)"
}
```

**Response Schema:**

```json
{
  "data": {
    "userId": "string",
    "roleId": "string",
    "roleName": "string",
    "sessionToken": "string"
  }
}
```

**Status Codes:**

- `200` - Success
- `400` - Validation error
- `404` - Role not found
- `403` - Forbidden
- `500` - Internal server error

---

#### GET /api/v1/profile

**Status:** FROZEN
**Description:** Returns user profile based on x-user-id and x-role-id headers

**Headers:**

- `x-user-id` (required) - User ID
- `x-role-id` (required) - Role ID

**Response Schema:**

```json
{
  "data": {
    "userId": "string",
    "roleId": "string",
    "roleName": "string",
    "name": "string"
  }
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized (missing user or role information)
- `500` - Internal server error

---

#### GET /api/v1/users

**Status:** FROZEN
**Description:** List all users (for admin)

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "name": "string",
      "email": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `500` - Internal server error

---

### Admin (Entity Administrator / Super Admin Only)

All admin endpoints require role: `Entity Administrator` or `Super Admin`

#### GET /api/v1/admin/companies

**Status:** FROZEN
**Description:** Get all companies (admin)

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### POST /api/v1/admin/companies

**Status:** FROZEN
**Description:** Create a new company (admin)

**Request Body:**

```json
{
  "name": "string (required)"
}
```

**Response Schema:**

```json
{
  "data": {
    "id": "number",
    "name": "string"
  },
  "message": "Company created successfully"
}
```

**Status Codes:**

- `201` - Created
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### DELETE /api/v1/admin/companies/:id

**Status:** FROZEN
**Description:** Delete a company (admin)

**Path Parameters:**

- `id` (string, required) - Company ID

**Response Schema:**

```json
{
  "success": true,
  "message": "Company deleted successfully"
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `404` - Company not found
- `500` - Internal server error

---

#### GET /api/v1/admin/teams

**Status:** FROZEN
**Description:** Get all teams (admin)

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### POST /api/v1/admin/teams

**Status:** FROZEN
**Description:** Create a new team (admin)

**Request Body:**

```json
{
  "name": "string (required)"
}
```

**Response Schema:**

```json
{
  "data": {
    "id": "number",
    "name": "string"
  },
  "message": "Team created successfully"
}
```

**Status Codes:**

- `201` - Created
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### DELETE /api/v1/admin/teams/:id

**Status:** FROZEN
**Description:** Delete a team (admin)

**Path Parameters:**

- `id` (string, required) - Team ID

**Response Schema:**

```json
{
  "success": true,
  "message": "Team deleted successfully"
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `404` - Team not found
- `500` - Internal server error

---

#### GET /api/v1/admin/projects

**Status:** FROZEN
**Description:** Get all projects (admin)

**Response Schema:**

```json
{
  "data": [
    {
      "id": "number",
      "name": "string",
      "companyId": "number"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### POST /api/v1/admin/projects

**Status:** FROZEN
**Description:** Create a new project (admin)

**Request Body:**

```json
{
  "name": "string (required)",
  "companyId": "number (required)"
}
```

**Response Schema:**

```json
{
  "data": {
    "id": "number",
    "name": "string",
    "companyId": "number"
  },
  "message": "Project created successfully"
}
```

**Status Codes:**

- `201` - Created
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### DELETE /api/v1/admin/projects/:id

**Status:** FROZEN
**Description:** Delete a project (admin)

**Path Parameters:**

- `id` (string, required) - Project ID

**Response Schema:**

```json
{
  "success": true,
  "message": "Project deleted successfully"
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `404` - Project not found
- `500` - Internal server error

---

#### GET /api/v1/admin/agents

**Status:** FROZEN
**Description:** Get all agents (admin)

**Query Parameters:**

- `teamId` (string, optional) - Filter by team ID
- `companyId` (string, optional) - Filter by company ID

**Response Schema:**

```json
{
  "data": [
    {
      "id": "string",
      "name": "string",
      "teamId": "number",
      "companyId": "number"
    }
  ],
  "meta": {
    "count": "number"
  }
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### POST /api/v1/admin/agents

**Status:** FROZEN
**Description:** Create a new agent (admin)

**Request Body:**

```json
{
  "name": "string (required)",
  "teamId": "number (required)",
  "companyId": "number (required)"
}
```

**Response Schema:**

```json
{
  "data": {
    "id": "string",
    "name": "string",
    "teamId": "number",
    "companyId": "number"
  },
  "message": "Agent created successfully"
}
```

**Status Codes:**

- `201` - Created
- `400` - Validation error
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `500` - Internal server error

---

#### DELETE /api/v1/admin/agents/:id

**Status:** FROZEN
**Description:** Delete an agent (admin)

**Path Parameters:**

- `id` (string, required) - Agent ID

**Response Schema:**

```json
{
  "success": true,
  "message": "Agent deleted successfully"
}
```

**Status Codes:**

- `200` - Success
- `401` - Unauthorized
- `403` - Forbidden (not admin role)
- `404` - Agent not found
- `409` - Conflict (agent has associated calls)
- `500` - Internal server error

---

## Error Response Format

All error responses follow this standard format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "requestId": "string (optional, for debugging)"
  },
  "details": {
    // Additional error details (optional, development only)
  }
}
```

### Common Error Codes

- `VALIDATION_ERROR` - Request validation failed (400)
- `NOT_FOUND` - Resource not found (404)
- `UNAUTHORIZED` - Missing or invalid authentication (401)
- `FORBIDDEN` - Insufficient permissions (403)
- `CONFLICT` - Resource conflict (409)
- `INTERNAL_ERROR` - Internal server error (500)
- `SERVICE_UNAVAILABLE` - Service temporarily unavailable (503)
- `UPSTREAM_ERROR` - Error from backend service (502)
- `TIMEOUT` - Request timed out (504)
- `WRITE_NOT_SUPPORTED` - Write operation not supported (501)
- `RANGE_NOT_SATISFIABLE` - HTTP Range not satisfiable (416)

---

## BFF Proxy Behavior

The BFF acts as a proxy layer:

1. **JSON Server** (port 3001) - Primary data source for calls, reference data
2. **.NET Mock API** (port 8081) - Audio files, legacy endpoints

The BFF:

- Aggregates data from multiple sources
- Transforms response formats for consistency
- Handles authentication and authorization
- Provides unified error handling
- Logs all requests with request IDs

---

## Contract Freeze Statement

**ALL ENDPOINTS, REQUEST/RESPONSE SCHEMAS, AND HTTP STATUS CODES LISTED IN THIS DOCUMENT ARE FROZEN FOR THE DURATION OF THE HACKATHON.**

No modifications to:

- Endpoint paths
- HTTP methods
- Request schemas
- Response schemas
- Status codes
- Error formats

are permitted during the hackathon period.

Any changes to this contract would break the frontend integration and violate the technical enabler requirements.

---

## References

- Postman Collection: `aqua-bff/AQUA_COMPLETE.postman_collection.json`
- BFF Source Code: `aqua-bff/src/routes/`
- Frontend API Client: `src/api/`
- Frontend Endpoint Constants: `src/constants/api.ts`

