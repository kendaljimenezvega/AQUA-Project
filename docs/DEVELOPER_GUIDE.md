# Developer Guide

This guide provides comprehensive instructions for setting up, building, running, and testing the AQUA MVP application.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Development Setup](#development-setup)
- [Building the Application](#building-the-application)
- [Running the Application](#running-the-application)
- [Testing](#testing)
- [Code Quality](#code-quality)
- [Project Structure](#project-structure)
- [Adding New Features](#adding-new-features)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** >= 20.0.0
- **npm** >= 10.0.0
- **Docker Desktop** (for running mock APIs)
- **Docker Compose** v2.0+
- **Git** (for version control)

### Browser Support

The application targets modern browsers that support ES2020 features:

- Chrome 80+
- Firefox 74+
- Safari 13.1+
- Edge 80+
- Opera 67+

## Quick Start

The fastest way to get started is using Docker Compose:

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd AQUA

# Start all services
docker-compose up --build
```

This will start:
- **Frontend** on http://localhost:5173
- **BFF** (Backend-for-Frontend) on http://localhost:3002
- **JSON Server Mock API** on http://localhost:3001
- **.NET Mock API** on http://localhost:8081

The application will be available at `http://localhost:5173` once all services are healthy.

## Development Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

The application uses environment variables for configuration. Create a `.env` file in the root directory:

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3002
VITE_API_PROVIDER=json-server  # or 'dotnet'
VITE_API_JSON_SERVER_URL=http://localhost:3001
VITE_API_DOTNET_URL=http://localhost:8081
```

**Note:** All environment variables are optional. The application will use sensible defaults if not provided.

### 3. Start Mock APIs

You need the mock APIs running before starting the frontend. Use Docker Compose:

```bash
# Start only the API services
docker-compose up json-server dotnet-mock-api bff
```

Or start all services:

```bash
docker-compose up
```

### 4. Start Development Server

```bash
npm run dev
```

The development server will start on `http://localhost:5173` with hot module replacement (HMR) enabled.

## Building the Application

### Production Build

```bash
npm run build
```

This will:
- Compile TypeScript
- Bundle and minify code
- Optimize assets
- Generate production-ready files in the `dist/` directory

### Preview Production Build

```bash
npm run preview
```

This serves the production build locally for testing.

### Build Configuration

The build is configured in `vite.config.ts`:
- **Target**: ES2020
- **Minification**: esbuild
- **Source maps**: Disabled (can be enabled for debugging)
- **Output**: `dist/` directory

## Running the Application

### Development Mode

```bash
# Start all services with Docker Compose
docker-compose up

# Or start frontend only (requires APIs to be running)
npm run dev
```

### Production Mode

```bash
# Build the application
npm run build

# Preview the build
npm run preview
```

### Docker Compose Services

The `docker-compose.yml` file defines four services:

1. **json-server**: JSON Server Mock API (port 3001)
2. **dotnet-mock-api**: .NET Mock API (port 8081)
3. **bff**: Backend-for-Frontend service (port 3002)
4. **frontend**: React application (port 5173)

**Useful Commands:**

```bash
# Start services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up --build

# Start specific service
docker-compose up json-server
```

## Testing

### Unit Tests

The project uses **Vitest** for unit testing.

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

**Test Configuration:**
- Test files: `src/**/*.{test,spec}.{ts,tsx}`
- Test environment: jsdom
- Setup file: `src/test/setup.ts`
- Coverage provider: v8

### End-to-End Tests

The project uses **Playwright** for E2E testing.

```bash
# Run E2E tests
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui

# Run E2E tests in headed mode (visible browser)
npm run test:e2e:headed
```

**E2E Test Configuration:**
- Tests located in `tests/e2e/`
- Supports multiple browsers (Chromium, Firefox, WebKit)
- Screenshots and videos on failure

### Writing Tests

**Unit Test Example:**

```typescript
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

**E2E Test Example:**

```typescript
import { test, expect } from '@playwright/test';

test('should navigate to calls page', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.click('text=Calls');
  await expect(page).toHaveURL(/.*calls/);
});
```

## Code Quality

### Type Checking

```bash
npm run type-check
```

Runs TypeScript compiler to check for type errors without emitting files.

### Linting

```bash
npm run lint
```

Runs ESLint to check code quality and enforce coding standards.

**Linting Rules:**
- TypeScript strict mode enabled
- React hooks rules enforced
- Unused variables and parameters flagged
- Import order and formatting

### Security Audit

```bash
npm run audit
```

Runs npm audit to check for security vulnerabilities (moderate+ severity).

### Run All Checks

```bash
npm run check
```

Runs type-check, lint, and audit in sequence. **Recommended before committing.**

## Project Structure

```
src/
├── api/              # API client and endpoint functions
│   ├── client.ts     # Axios instance configuration
│   └── endpoints/    # API endpoint functions
├── components/       # Reusable UI components
│   ├── ui/          # shadcn/ui components
│   ├── layout/      # Layout components (Header, Sidebar, etc.)
│   └── common/      # Common reusable components
├── features/         # Feature-based modules
│   ├── calls/       # Call management feature
│   ├── dashboard/   # Dashboard feature
│   ├── upload/      # Audio upload feature
│   └── ...          # Other features
├── store/           # Zustand state management
│   ├── profileStore.ts
│   └── ...
├── hooks/           # Custom React hooks
│   ├── useApi.ts
│   └── ...
├── types/           # TypeScript type definitions
│   ├── api.types.ts
│   └── ...
├── constants/       # Application constants
│   ├── routes.ts
│   └── ...
└── lib/             # Utilities and helpers
    ├── api-helpers.ts
    └── ...
```

### Feature-Based Architecture

Each feature is self-contained with its own:
- Components (`components/`)
- Hooks (`hooks/`)
- Types (`types/`)
- API functions (in `src/api/endpoints/`)

This makes the codebase maintainable and scalable.

## Adding New Features

### 1. Create Feature Directory

```bash
mkdir -p src/features/my-feature/components
mkdir -p src/features/my-feature/hooks
mkdir -p src/features/my-feature/types
```

### 2. Create API Functions

Add API endpoint functions in `src/api/endpoints/my-feature.ts`:

```typescript
import { apiClient } from '@/api/client';
import type { MyFeatureData } from '@/features/my-feature/types';

export async function getMyFeatureData(): Promise<MyFeatureData> {
  const response = await apiClient.get('/my-feature');
  return response.data;
}
```

### 3. Create Components

Create feature components in `src/features/my-feature/components/`:

```typescript
import { useApi } from '@/hooks/useApi';
import { getMyFeatureData } from '@/api/endpoints/my-feature';

export function MyFeatureComponent() {
  const { data, loading, error } = useApi(getMyFeatureData);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>{/* Feature UI */}</div>;
}
```

### 4. Add Routes

Update `src/App.tsx` to add routes:

```typescript
import { MyFeatureComponent } from '@/features/my-feature/components/MyFeatureComponent';

// In Routes
<Route path="/my-feature" element={<MyFeatureComponent />} />
```

### 5. Update Navigation

Update `src/components/layout/Sidebar.tsx` to add navigation links:

```typescript
<NavLink to="/my-feature">My Feature</NavLink>
```

### 6. Add Types

Define TypeScript types in `src/features/my-feature/types/index.ts`:

```typescript
export interface MyFeatureData {
  id: string;
  name: string;
  // ...
}
```

## Troubleshooting

### Port Already in Use

If port 5173 is already in use:

```bash
# Find process using the port
lsof -i :5173

# Kill the process
kill -9 <PID>

# Or change the port in vite.config.ts
```

### Docker Services Not Starting

```bash
# Check service status
docker-compose ps

# View logs for specific service
docker-compose logs json-server

# Restart services
docker-compose restart
```

### API Connection Errors

1. Verify APIs are running:
   ```bash
   curl http://localhost:3001/Companies
   curl http://localhost:8081/health
   curl http://localhost:3002/health
   ```

2. Check environment variables in `.env`

3. Verify network connectivity:
   ```bash
   docker-compose ps
   ```

### Type Errors

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache

# Reinstall dependencies
rm -rf node_modules
npm install

# Run type check
npm run type-check
```

### Build Errors

```bash
# Clear build cache
rm -rf dist
rm -rf node_modules/.vite

# Rebuild
npm run build
```

### Test Failures

```bash
# Clear test cache
rm -rf node_modules/.vitest

# Run tests with verbose output
npm test -- --reporter=verbose
```

## Additional Resources

- [README.md](../README.md) - Project overview and features
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture documentation
- [API_INTEGRATION.md](./API_INTEGRATION.md) - API integration guide
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Deployment instructions
- [PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md](../PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md) - Product requirements

## Getting Help

If you encounter issues not covered in this guide:

1. Check the [Troubleshooting](#troubleshooting) section
2. Review the [PRD](../PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md) for requirements
3. Check existing issues or create a new one
4. Review the codebase for similar implementations

