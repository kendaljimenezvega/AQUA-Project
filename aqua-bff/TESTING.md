# Testing Guide

This document explains how to run tests for the AQUA BFF and what's been tested.

## Test Setup

The BFF uses **Jest** as the testing framework with:

- **ts-jest** for TypeScript support
- **supertest** for HTTP endpoint testing
- **jest.fn()** for mocking dependencies

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

This will automatically re-run tests when files change.

### Run Tests with Coverage

```bash
npm run test:coverage
```

This generates a coverage report showing which lines of code are tested.

## Test Structure

Tests are organized in `__tests__` directories next to the code they test:

```
src/
├── services/
│   ├── __tests__/
│   │   ├── reference.service.test.ts
│   │   └── calls.service.test.ts
│   ├── reference.service.ts
│   └── calls.service.ts
├── routes/
│   ├── __tests__/
│   │   ├── reference.routes.test.ts
│   │   └── calls.routes.test.ts
│   ├── reference.routes.ts
│   └── calls.routes.ts
```

## What's Tested

### Reference Service Tests (`reference.service.test.ts`)

Tests for the reference data service with caching:

- ✅ **getCompanies()** - Fetches and caches companies
- ✅ **getTeams()** - Fetches and caches teams
- ✅ **getProjects()** - Fetches and caches projects
- ✅ **getAgents()** - Fetches and caches agents
- ✅ **getRoles()** - Fetches and caches roles
- ✅ **Caching behavior** - Verifies cache hits and TTL expiration

**Key Test Cases:**

- First call fetches from API (cached: false)
- Second call within TTL uses cache (cached: true)
- Cache expires after 5 minutes and refetches

### Reference Routes Tests (`reference.routes.test.ts`)

Integration tests for reference data endpoints:

- ✅ **GET /api/v1/companies** - Returns companies successfully
- ✅ **GET /api/v1/teams** - Returns teams successfully
- ✅ **GET /api/v1/projects** - Returns projects successfully
- ✅ **GET /api/v1/agents** - Returns agents successfully
- ✅ **GET /api/v1/roles** - Returns roles successfully
- ✅ **Error handling** - Handles service errors gracefully

### Calls Service Tests (`calls.service.test.ts`)

Tests for call details aggregation logic:

- ✅ **Full aggregation** - Aggregates data from all sources (JSON Server Calls, CallSummary, .NET API)
- ✅ **Partial data handling** - Handles missing call data gracefully
- ✅ **Missing summary handling** - Handles missing call summary gracefully
- ✅ **Missing audio handling** - Handles missing audio gracefully
- ✅ **API error handling** - Handles API errors gracefully
- ✅ **Not found error** - Throws error when both call and summary are missing
- ✅ **Status mapping** - Maps processState to status enum correctly
- ✅ **Score extraction** - Extracts scores from scoreCard correctly
- ✅ **Flag extraction** - Extracts flags from anomalies and issues

**Key Test Cases:**

- Aggregates data from JSON Server `/Calls?callId={callId}`
- Aggregates data from JSON Server `/CallSummary?callId={callId}`
- Fetches audio from .NET API `/Audios?transactionId={transactionId}`
- Enriches with reference data (company, project, agent)
- Handles partial failures without crashing

### Calls Routes Tests (`calls.routes.test.ts`)

Integration tests for call details endpoint:

- ✅ **GET /api/v1/calls/:callId** - Returns call details successfully
- ✅ **404 handling** - Returns 404 when call is not found
- ✅ **Error handling** - Handles service errors with 500 status
- ✅ **Parameter validation** - Validates callId parameter

## Test Coverage

Current test coverage includes:

- **27 tests** across 4 test suites
- **100% pass rate**
- All services and routes are tested
- Error cases are covered
- Edge cases are handled

## Mocking Strategy

Tests use Jest mocks to isolate units:

1. **Client mocks** - `jsonServerClient` and `mockApiClient` are mocked
2. **Service mocks** - Services are mocked in route tests
3. **No real API calls** - All tests run without hitting real APIs

## Running Tests in CI/CD

Tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions step
- name: Run tests
  run: npm test
```

## Troubleshooting

### Tests fail with "Cannot find module"

- Make sure dependencies are installed: `npm install`
- Clear Jest cache: `npm test -- --clearCache`

### Tests timeout

- Increase timeout in `jest.config.js` if needed
- Check for hanging async operations

### Coverage not generating

- Run `npm run test:coverage`
- Check that files aren't excluded in `jest.config.js`

## Next Steps

To add more tests:

1. Create a new test file in the appropriate `__tests__` directory
2. Follow the existing test patterns
3. Mock external dependencies
4. Test both success and error cases
5. Run `npm test` to verify







