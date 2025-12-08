# BFF Testing Guide

This guide explains how to test the BFF (Backend for Frontend) layer independently, without connecting to the frontend.

## Prerequisites

1. **Node.js** >= 20.0.0
2. **npm** >= 10.0.0
3. **JSON Server** running on port 3000
4. **.NET Mock API** running on port 8081 (optional, some endpoints will work without it)

## Quick Start

### Option 1: Using the Test Script (Recommended)

```bash
# Make sure JSON Server and .NET Mock API are running first
cd aqua-bff
./test-standalone.sh

# Or run in development mode (with watch)
./test-standalone.sh --dev
```

The script will:
- Check if dependencies are running
- Build the BFF if needed
- Start the BFF on port 3002
- Wait for services to be ready
- Display test endpoints

### Option 2: Manual Setup

```bash
# 1. Install dependencies
npm install

# 2. Build the project
npm run build

# 3. Start the BFF
npm start

# Or run in development mode
npm run dev
```

## Testing Endpoints

### Health Check

```bash
curl http://localhost:3002/health
```

Expected response:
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

### Calls List

```bash
# Get all calls
curl http://localhost:3002/api/v1/calls

# Get calls with filters
curl "http://localhost:3002/api/v1/calls?companyId=1&page=1&pageSize=20"

# Get calls by date range
curl "http://localhost:3002/api/v1/calls?dateFrom=2024-01-01T00:00:00Z&dateTo=2024-12-31T23:59:59Z"

# Get flagged calls
curl "http://localhost:3002/api/v1/calls?flagged=high"
```

### Call Details

```bash
# Get call details by callId
curl http://localhost:3002/api/v1/calls/{callId}
```

### Reference Data

```bash
# Get companies
curl http://localhost:3002/api/v1/companies

# Get projects
curl http://localhost:3002/api/v1/projects

# Get agents
curl http://localhost:3002/api/v1/agents

# Get teams
curl http://localhost:3002/api/v1/teams

# Get roles
curl http://localhost:3002/api/v1/roles
```

### Statistics

```bash
# Get statistics
curl "http://localhost:3002/api/v1/statistics?dateFrom=2024-01-01T00:00:00Z&dateTo=2024-12-31T23:59:59Z"

# Get drillthrough
curl "http://localhost:3002/api/v1/statistics/drillthrough?flagLevel=high"
```

### Uploads

```bash
# Upload audio files (requires multipart/form-data)
curl -X POST http://localhost:3002/api/v1/uploads \
  -F "audioFiles=@file1.mp3" \
  -F "audioFiles=@file2.mp3" \
  -F "agentId=agent-1" \
  -F "companyId=company-1" \
  -F "projectId=project-1"

# Get upload status
curl http://localhost:3002/api/v1/uploads/{transactionId}
```

### Authentication

```bash
# Get available roles
curl http://localhost:3002/api/v1/auth/roles

# Select role (mock login)
curl -X POST http://localhost:3002/api/v1/auth/select-role \
  -H "Content-Type: application/json" \
  -d '{"roleId": "1", "userId": "user-1"}'

# Get profile (requires headers)
curl http://localhost:3002/api/v1/profile \
  -H "x-user-id: user-1" \
  -H "x-role-id: 1"
```

### Admin Endpoints (Requires Role Headers)

```bash
# Get companies (admin)
curl http://localhost:3002/api/v1/admin/companies \
  -H "x-user-id: admin-1" \
  -H "x-role-id: 1"

# Create company
curl -X POST http://localhost:3002/api/v1/admin/companies \
  -H "x-user-id: admin-1" \
  -H "x-role-id: 1" \
  -H "Content-Type: application/json" \
  -d '{"name": "New Company"}'
```

## Running Tests

### Unit Tests

```bash
npm test
```

### Watch Mode

```bash
npm run test:watch
```

### Coverage

```bash
npm run test:coverage
```

## Testing with Postman

1. Import the Postman collection from `docs/JSON Server/Hackaton Collection.postman_collection.json`
2. Update the base URL to `http://localhost:3002`
3. Update endpoint paths to use BFF paths (e.g., `/api/v1/calls` instead of `/Calls`)
4. Add required headers for authenticated endpoints:
   - `x-user-id: <user-id>`
   - `x-role-id: <role-id>`

## Common Issues

### Port Already in Use

If port 3002 is already in use:

```bash
# Find the process
lsof -i :3002

# Kill the process
kill -9 <PID>
```

Or set a different port:

```bash
PORT=3003 npm start
```

### JSON Server Not Responding

1. Check if JSON Server is running:
   ```bash
   curl http://localhost:3000/Companies
   ```

2. If using Docker:
   ```bash
   docker ps | grep json-server
   ```

3. Restart JSON Server if needed:
   ```bash
   cd json-server
   docker-compose restart
   ```

### .NET Mock API Not Responding

Some endpoints will work without the .NET Mock API, but audio-related endpoints will fail. To start the .NET Mock API, follow the instructions in the main project documentation.

### Request ID Not in Response

Request IDs are automatically added by the BFF middleware. Check response headers for `x-request-id`.

## Debugging

### Enable Debug Logging

Set the log level:

```bash
LOG_LEVEL=debug npm start
```

### View Logs

Logs are output to stdout in JSON format. Use `pino-pretty` for readable logs:

```bash
npm start | npx pino-pretty
```

### Check Request IDs

All requests get a unique request ID. Check logs for correlation:

```bash
# Filter logs by request ID
npm start | npx pino-pretty | grep "requestId"
```

## Next Steps

After testing the BFF independently:

1. Verify all endpoints return expected data
2. Test error scenarios (invalid IDs, missing data, etc.)
3. Test role-based authorization
4. Test file uploads
5. Connect the frontend to the BFF (see frontend integration guide)

## Additional Resources

- [API Documentation](./API_DOCUMENTATION.md)
- [Configuration Guide](./CONFIGURATION.md)
- [Test Data Setup](./test-data-setup.md)




