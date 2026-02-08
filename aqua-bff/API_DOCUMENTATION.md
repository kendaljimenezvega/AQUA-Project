# BFF API Documentation

Complete API reference for the AQUA BFF (Backend for Frontend) layer.

## Base URL

```
http://localhost:3002
```

## Common Headers

All requests should include:

```
Content-Type: application/json
Accept: application/json
```

For authenticated endpoints:

```
x-user-id: <user-id>
x-role-id: <role-id>
```

## Response Format

### Success Response

Most endpoints return data in this format:

```json
{
  "data": { ... },
  "meta": {
    "count": 10,
    "cached": false,
    "requestId": "uuid"
  }
}
```

### Error Response

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  },
  "requestId": "uuid"
}
```

## Request IDs

All requests receive a unique `x-request-id` header in the response. This ID is used for request tracing and logging.

## Endpoints

### Health Check

#### GET /health

Check BFF health and dependency status.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0",
  "dependencies": {
    "jsonServer": "ok",
    "mockApi": "ok"
  }
}
```

**Status Codes:**
- `200`: All systems operational
- `503`: One or more dependencies are degraded

---

### Calls

#### GET /api/v1/calls

Get list of calls with optional filters.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `companyId` | number | No | Filter by company ID |
| `projectId` | number | No | Filter by project ID |
| `agentId` | string | No | Filter by agent ID |
| `dateFrom` | string (ISO 8601) | No | Filter calls from this date |
| `dateTo` | string (ISO 8601) | No | Filter calls to this date |
| `flagged` | enum: `high`, `medium`, `low` | No | Filter by flag severity |
| `page` | number | No | Page number (default: 1) |
| `pageSize` | number | No | Items per page (default: 20, max: 100) |

**Example Request:**

```
GET /api/v1/calls?companyId=1&page=1&pageSize=20
```

**Response:**

```json
{
  "data": [
    {
      "id": "call-1",
      "callId": "call-1",
      "transactionId": "txn-1",
      "dateTime": "2024-01-01T10:00:00Z",
      "duration": 300,
      "company": { "id": "1", "name": "Company A" },
      "project": { "id": "1", "name": "Project A" },
      "agent": { "id": "1", "name": "Agent A", "email": "redacted@example.com" },
      "aiScore": 85,
      "finalScore": null,
      "flags": [
        {
          "code": "ANOMALY",
          "severity": "high",
          "description": "Anomaly detected"
        }
      ],
      "status": "done"
    }
  ],
  "meta": {
    "count": 1,
    "page": 1,
    "pageSize": 20,
    "totalPages": 1
  }
}
```

#### GET /api/v1/calls/:callId

Get detailed information about a specific call.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `callId` | string | Yes | Call ID |

**Response:**

```json
{
  "data": {
    "id": "call-1",
    "callId": "call-1",
    "transactionId": "txn-1",
    "status": "done",
    "dateTime": "2024-01-01T10:00:00Z",
    "duration": 300,
    "company": { "id": "1", "name": "Company A" },
    "project": { "id": "1", "name": "Project A" },
    "agent": { "id": "1", "name": "Agent A", "email": "redacted@example.com" },
    "summary": "Call summary text",
    "scores": {
      "aiScore": 85,
      "finalScore": null,
      "isOverridden": false,
      "sections": [
        {
          "name": "Section - Question",
          "score": 8,
          "weight": 10
        }
      ]
    },
    "flags": [
      {
        "code": "ANOMALY",
        "severity": "high",
        "description": "Anomaly detected"
      }
    ],
    "transcripts": {
      "diarized": [
        {
          "speaker": "Agent",
          "text": "Hello, how can I help you?"
        }
      ],
      "raw": "Full transcript text"
    },
    "sentiment": {
      "overall": 75,
      "timeline": [
        { "timestamp": 0, "score": 70 },
        { "timestamp": 150, "score": 80 }
      ]
    },
    "qcFeedback": {
      "summary": null,
      "lastUpdatedBy": null,
      "lastUpdatedAt": null
    },
    "audioUrl": "base64-encoded-audio"
  }
}
```

#### GET /api/v1/calls/:callId/audio

Stream audio file for a call. Supports HTTP Range requests for seeking.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `callId` | string | Yes | Call ID |

**Headers:**

- `Range: bytes=0-1023` (optional) - Request partial content

**Response:**

- `200`: Full audio file
- `206`: Partial content (Range request)
- `416`: Range not satisfiable

**Response Headers:**

```
Content-Type: audio/mpeg
Content-Length: <file-size>
Accept-Ranges: bytes
Content-Range: bytes 0-1023/<total-size> (for 206 responses)
```

#### POST /api/v1/calls/:callId/feedback

Save QC feedback for a call. **Requires Quality Control role.**

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `callId` | string | Yes | Call ID |

**Request Body:**

```json
{
  "summary": "QC feedback summary text (max 2000 characters)"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "callId": "call-1",
    "summary": "QC feedback summary",
    "savedAt": "2024-01-01T10:00:00Z",
    "savedBy": "user-1"
  }
}
```

#### PUT /api/v1/calls/:callId/score

Override AI score with final score. **Requires Quality Control role.**

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `callId` | string | Yes | Call ID |

**Request Body:**

```json
{
  "finalScore": 90,
  "reason": "Optional reason for override (max 500 characters)"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "callId": "call-1",
    "aiScore": 85,
    "finalScore": 90,
    "isOverridden": true,
    "overriddenAt": "2024-01-01T10:00:00Z",
    "overriddenBy": "user-1"
  }
}
```

---

### Reference Data

#### GET /api/v1/companies

Get all companies.

**Response:**

```json
{
  "data": [
    { "id": "1", "name": "Company A" }
  ],
  "meta": {
    "count": 1,
    "cached": false
  }
}
```

#### GET /api/v1/projects

Get all projects.

**Response:**

```json
{
  "data": [
    { "id": "1", "name": "Project A" }
  ],
  "meta": {
    "count": 1,
    "cached": false
  }
}
```

#### GET /api/v1/teams

Get all teams.

**Response:**

```json
{
  "data": [
    { "id": "1", "name": "Team A" }
  ],
  "meta": {
    "count": 1,
    "cached": false
  }
}
```

#### GET /api/v1/agents

Get all agents.

**Response:**

```json
{
  "data": [
    {
      "id": "1",
      "firstname": "John",
      "lastname": "Doe",
      "email": "redacted@example.com",
      "phone": "+000-000-0000",
      "role": "Agent",
      "company": "Company A",
      "project": ["Project A"]
    }
  ],
  "meta": {
    "count": 1,
    "cached": false
  }
}
```

#### GET /api/v1/roles

Get all roles.

**Response:**

```json
{
  "data": [
    {
      "id": "1",
      "name": "Quality Control",
      "permissions": ["read", "write"]
    }
  ],
  "meta": {
    "count": 1,
    "cached": false
  }
}
```

---

### Statistics

#### GET /api/v1/statistics

Get aggregated statistics with optional filters.

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `dateFrom` | string (ISO 8601) | No | Filter from date |
| `dateTo` | string (ISO 8601) | No | Filter to date |
| `companyId` | string | No | Filter by company ID |
| `projectId` | string | No | Filter by project ID |
| `agentId` | string | No | Filter by agent ID |

**Response:**

```json
{
  "data": {
    "totalCalls": 100,
    "scores": {
      "average": 85.5,
      "source": "ai",
      "min": 60,
      "max": 100
    },
    "flaggedCalls": {
      "total": 20,
      "percentage": 20.0,
      "byLevel": {
        "high": { "count": 5, "percentage": 5.0 },
        "medium": { "count": 10, "percentage": 10.0 },
        "low": { "count": 5, "percentage": 5.0 }
      }
    },
    "topIssues": [
      { "issue": "Issue A", "count": 10, "percentage": 10.0 }
    ],
    "scoreDistribution": {
      "excellent": { "range": "90-100", "count": 30, "percentage": 30.0 },
      "good": { "range": "75-89", "count": 40, "percentage": 40.0 },
      "needsImprovement": { "range": "60-74", "count": 20, "percentage": 20.0 },
      "poor": { "range": "0-59", "count": 10, "percentage": 10.0 }
    },
    "trendByDate": [
      {
        "date": "2024-01-01",
        "avgScore": 85.0,
        "callCount": 10,
        "flaggedCount": 2
      }
    ],
    "byAgent": [
      {
        "agentId": "1",
        "agentName": "Agent A",
        "callCount": 20,
        "avgScore": 88.0,
        "flaggedCount": 2
      }
    ],
    "byCompany": [
      {
        "companyId": "1",
        "companyName": "Company A",
        "callCount": 50,
        "avgScore": 86.0
      }
    ]
  },
  "meta": {
    "filtersApplied": { ... },
    "dataPoints": 100,
    "generatedAt": "2024-01-01T10:00:00Z"
  }
}
```

#### GET /api/v1/statistics/drillthrough

Get calls list based on statistics filter context + drill-down selection.

**Query Parameters:**

Same as `/api/v1/statistics` plus:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `flagLevel` | enum: `high`, `medium`, `low` | No | Filter by flag level |
| `issueType` | string | No | Filter by issue type |
| `scoreRange` | enum: `excellent`, `good`, `needsImprovement`, `poor` | No | Filter by score range |

**Response:**

```json
{
  "data": [ ... ], // Array of CallSummary objects
  "meta": {
    "drillContext": "high flags",
    "filters": { ... },
    "count": 10,
    "generatedAt": "2024-01-01T10:00:00Z"
  }
}
```

---

### Uploads

#### POST /api/v1/uploads

Upload audio files with metadata.

**Content-Type:** `multipart/form-data`

**Form Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `audioFiles` | file[] | Yes | MP3 audio files (multiple allowed) |
| `agentId` | string | Yes | Agent ID |
| `companyId` | string | Yes | Company ID |
| `projectId` | string | Yes | Project ID |

**Limits:**
- Max file size: 50 MB per file
- Max batch size: 300 MB total
- Allowed types: MP3 only

**Response:**

```json
{
  "transactionId": "txn-123",
  "totalFiles": 2,
  "successful": 2,
  "failed": 0,
  "results": [
    {
      "fileId": "file-1",
      "fileName": "audio1.mp3",
      "status": "queued",
      "sizeMB": 5.2
    }
  ],
  "errors": []
}
```

#### GET /api/v1/uploads/:transactionId

Get upload status by transaction ID.

**Path Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `transactionId` | string | Yes | Transaction ID |

**Response:**

```json
{
  "transactionId": "txn-123",
  "totalFiles": 2,
  "successful": 2,
  "failed": 0,
  "results": [
    {
      "fileId": "file-1",
      "fileName": "audio1.mp3",
      "status": "done",
      "sizeMB": 5.2
    }
  ],
  "errors": []
}
```

---

### Authentication

#### GET /api/v1/auth/roles

Get available roles.

**Response:**

```json
{
  "data": [
    {
      "id": "1",
      "name": "Quality Control",
      "permissions": ["read", "write"]
    }
  ],
  "meta": {
    "count": 1
  }
}
```

#### POST /api/v1/auth/select-role

Mock "login" - validates role exists and returns session info.

**Request Body:**

```json
{
  "roleId": "1",
  "userId": "user-1"
}
```

**Response:**

```json
{
  "data": {
    "userId": "user-1",
    "roleId": "1",
    "roleName": "Quality Control",
    "sessionToken": "mock-token"
  }
}
```

#### GET /api/v1/profile

Get user profile. **Requires authentication headers.**

**Headers:**

```
x-user-id: <user-id>
x-role-id: <role-id>
```

**Response:**

```json
{
  "data": {
    "userId": "user-1",
    "name": "John Doe",
    "role": {
      "id": "1",
      "name": "Quality Control"
    }
  }
}
```

#### GET /api/v1/users

List all users (for admin).

**Response:**

```json
{
  "data": [
    {
      "id": "1",
      "name": "John",
      "lastName": "Doe",
      "roleId": 1
    }
  ],
  "meta": {
    "count": 1
  }
}
```

---

### Admin

All admin endpoints require **Entity Administrator** or **Super Admin** role.

#### GET /api/v1/admin/companies

Get all companies (admin view).

#### POST /api/v1/admin/companies

Create a new company.

**Request Body:**

```json
{
  "name": "New Company"
}
```

#### DELETE /api/v1/admin/companies/:id

Delete a company.

#### GET /api/v1/admin/teams

Get all teams (admin view).

#### POST /api/v1/admin/teams

Create a new team.

**Request Body:**

```json
{
  "name": "New Team"
}
```

#### DELETE /api/v1/admin/teams/:id

Delete a team.

#### GET /api/v1/admin/projects

Get all projects (admin view).

#### POST /api/v1/admin/projects

Create a new project.

**Request Body:**

```json
{
  "name": "New Project"
}
```

#### DELETE /api/v1/admin/projects/:id

Delete a project.

#### GET /api/v1/admin/agents

Get all agents (admin view).

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `teamId` | string | No | Filter by team ID |
| `companyId` | string | No | Filter by company ID |

#### POST /api/v1/admin/agents

Create a new agent.

**Request Body:**

```json
{
  "firstname": "John",
  "lastname": "Doe",
  "email": "redacted@example.com",
  "phone": "+000-000-0000",
  "role": "Agent",
  "company": "Company A",
  "project": ["Project A"]
}
```

#### DELETE /api/v1/admin/agents/:id

Delete an agent.

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `UPSTREAM_ERROR` | 502 | Downstream API error |
| `INTERNAL_ERROR` | 500 | Internal server error |

## Rate Limiting

Currently not implemented. Will be added in future versions.

## Caching

Reference data endpoints (companies, projects, teams, agents, roles) are cached for 5 minutes to reduce load on JSON Server.

## Pagination

List endpoints support pagination:

- `page`: Page number (1-based, default: 1)
- `pageSize`: Items per page (default: 20, max: 100)

Response includes pagination metadata:

```json
{
  "meta": {
    "count": 20,
    "page": 1,
    "pageSize": 20,
    "totalPages": 5
  }
}
```




