# Test Data Setup Guide

This guide explains how to set up test data for the BFF layer.

## JSON Server Test Data

The JSON Server uses a `db.json` file located at `json-server/db.json`. This file contains all the test data.

### Required Data

The BFF expects the following resources in `db.json`:

1. **Calls** - Call records with full details
2. **CallSummary** - Call summary records
3. **Companies** - Company reference data
4. **Projects** - Project reference data
5. **Teams** - Team reference data
6. **Agents** - Agent reference data
7. **Roles** - Role definitions
8. **Users** - User records
9. **Profiles** - User profiles
10. **Notifications** - Notification records
11. **Configurations** - Configuration settings

### Sample Data Structure

```json
{
  "Calls": [
    {
      "id": "call-1",
      "callId": "call-1",
      "transactionId": "txn-1",
      "companyId": 1,
      "projectId": 1,
      "agentName": "John Doe",
      "audioName": "audio1.mp3",
      "processDate": "2024-01-01T10:00:00Z",
      "processState": "Completed",
      "transcription": {
        "transcriptionText": "Full transcript",
        "diarization": [
          {
            "turnIndex": 1,
            "speaker": "Agent",
            "text": "Hello",
            "sentiment": "Positive"
          }
        ]
      },
      "scoreCard": {
        "groups": [
          {
            "groupId": 1,
            "groupName": "Quality",
            "questions": [
              {
                "id": 1,
                "text": "Question 1",
                "score": 8,
                "maxPoint": 10,
                "result": "Pass"
              }
            ]
          }
        ]
      },
      "sentimentAnalisys": {
        "sentiment": [
          {
            "speaker": "Customer",
            "averageScore": 75,
            "trend": "improving",
            "evidences": []
          }
        ],
        "summary": "Overall positive sentiment"
      },
      "anomaly": {
        "flag": "Green",
        "justification": []
      }
    }
  ],
  "CallSummary": [
    {
      "id": "summary-1",
      "callId": "call-1",
      "transactionId": "txn-1",
      "companyId": 1,
      "projectId": 1,
      "agentName": "John Doe",
      "processDate": "2024-01-01T10:00:00Z",
      "scoreCard": 85,
      "Flagged": false,
      "Issues": []
    }
  ],
  "Companies": [
    {
      "id": "1",
      "name": "Company A"
    }
  ],
  "Projects": [
    {
      "id": "1",
      "name": "Project A"
    }
  ],
  "Teams": [
    {
      "id": "1",
      "name": "Team A"
    }
  ],
  "Agents": [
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
  "Roles": [
    {
      "id": "1",
      "name": "Quality Control",
      "permissions": ["read", "write"]
    }
  ],
  "Users": [
    {
      "id": "1",
      "name": "John",
      "lastName": "Doe",
      "roleId": 1
    }
  ]
}
```

## .NET Mock API Test Data

The .NET Mock API handles audio files. Test data setup depends on the Mock API implementation.

### Audio Files

Audio files should be uploaded via the BFF upload endpoint:

```bash
curl -X POST http://localhost:3002/api/v1/uploads \
  -F "audioFiles=@test-audio.mp3" \
  -F "agentId=1" \
  -F "companyId=1" \
  -F "projectId=1"
```

## Setting Up Test Data

### Option 1: Use Existing db.json

If `json-server/db.json` already exists with test data:

1. Start JSON Server:
   ```bash
   cd json-server
   docker-compose up -d
   ```

2. Verify data is loaded:
   ```bash
   curl http://localhost:3000/Companies
   ```

### Option 2: Create New Test Data

1. Create or edit `json-server/db.json`
2. Add test data following the structure above
3. Restart JSON Server:
   ```bash
   cd json-server
   docker-compose restart
   ```

### Option 3: Use JSON Server CLI

1. Install JSON Server:
   ```bash
   npm install -g json-server
   ```

2. Create `db.json` with test data

3. Start JSON Server:
   ```bash
   json-server --watch db.json --port 3000
   ```

## Test Data Requirements

### For Calls List Endpoint

- At least 5-10 call records in `Calls` or `CallSummary`
- Mix of different companies, projects, and agents
- Some calls with flags (Flagged: true)
- Calls with different dates for date range filtering

### For Call Details Endpoint

- At least one call with full details:
  - Transcription with diarization
  - ScoreCard with groups and questions
  - Sentiment analysis
  - Anomaly data

### For Statistics Endpoint

- Multiple calls with different:
  - Scores (0-100 range)
  - Flag statuses
  - Dates (for trend analysis)
  - Companies and projects

### For Reference Data Endpoints

- At least 2-3 records each for:
  - Companies
  - Projects
  - Teams
  - Agents
  - Roles

### For Admin Endpoints

- Same as reference data, plus:
  - Users with different roles

## Validating Test Data

After setting up test data, validate it:

```bash
# Check companies
curl http://localhost:3000/Companies

# Check calls
curl http://localhost:3000/Calls

# Check call summaries
curl http://localhost:3000/CallSummary

# Test BFF endpoints
curl http://localhost:3002/api/v1/companies
curl http://localhost:3002/api/v1/calls
```

## Common Issues

### Empty Responses

If endpoints return empty arrays:

1. Check `db.json` has data
2. Verify JSON Server is running
3. Check JSON Server logs for errors
4. Validate JSON syntax in `db.json`

### Missing Fields

If responses are missing expected fields:

1. Check data structure matches expected schema
2. Verify field names match exactly (case-sensitive)
3. Check for typos in field names

### Date Format Issues

Dates should be in ISO 8601 format:

```
"2024-01-01T10:00:00Z"
```

Not:

```
"2024-01-01 10:00:00"
"01/01/2024"
```

## Sample Test Data Generator

You can use this Node.js script to generate sample test data:

```javascript
const fs = require('fs');

const db = {
  Calls: [],
  CallSummary: [],
  Companies: [
    { id: "1", name: "Company A" },
    { id: "2", name: "Company B" }
  ],
  Projects: [
    { id: "1", name: "Project A" },
    { id: "2", name: "Project B" }
  ],
  Teams: [
    { id: "1", name: "Team A" }
  ],
  Agents: [
    {
      id: "1",
      firstname: "John",
      lastname: "Doe",
      email: "redacted@example.com",
      phone: "+000-000-0000",
      role: "Agent",
      company: "Company A",
      project: ["Project A"]
    }
  ],
  Roles: [
    { id: "1", name: "Quality Control", permissions: ["read", "write"] }
  ],
  Users: [
    { id: "1", name: "John", lastName: "Doe", roleId: 1 }
  ]
};

// Generate sample calls
for (let i = 1; i <= 10; i++) {
  db.Calls.push({
    id: `call-${i}`,
    callId: `call-${i}`,
    transactionId: `txn-${i}`,
    companyId: (i % 2) + 1,
    projectId: (i % 2) + 1,
    agentName: "John Doe",
    audioName: `audio${i}.mp3`,
    processDate: new Date(2024, 0, i, 10, 0, 0).toISOString(),
    processState: "Completed",
    transcription: {
      transcriptionText: `Transcript ${i}`,
      diarization: []
    },
    scoreCard: {
      groups: []
    },
    sentimentAnalisys: {
      sentiment: [],
      summary: ""
    },
    anomaly: {
      flag: "Green",
      justification: []
    }
  });

  db.CallSummary.push({
    id: `summary-${i}`,
    callId: `call-${i}`,
    transactionId: `txn-${i}`,
    companyId: (i % 2) + 1,
    projectId: (i % 2) + 1,
    agentName: "John Doe",
    processDate: new Date(2024, 0, i, 10, 0, 0).toISOString(),
    scoreCard: 80 + (i % 20),
    Flagged: i % 3 === 0,
    Issues: i % 3 === 0 ? ["Issue found"] : []
  });
}

fs.writeFileSync('db.json', JSON.stringify(db, null, 2));
console.log('Test data generated!');
```

## Next Steps

After setting up test data:

1. Verify all endpoints work with test data
2. Test filtering and pagination
3. Test error scenarios (invalid IDs, missing data)
4. Test role-based authorization
5. Test file uploads




