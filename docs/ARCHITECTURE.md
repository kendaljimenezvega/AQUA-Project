# Architecture Documentation

This document describes the system architecture, design patterns, and technical decisions for the AQUA MVP application.

## Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Backend-for-Frontend (BFF)](#backend-for-frontend-bff)
- [API Architecture](#api-architecture)
- [State Management](#state-management)
- [Routing](#routing)
- [Styling Architecture](#styling-architecture)
- [Design Patterns](#design-patterns)
- [Technology Stack](#technology-stack)
- [Data Flow](#data-flow)
- [Security Considerations](#security-considerations)

## Overview

AQUA MVP is a Single Page Application (SPA) built with React 18+ and TypeScript. The application follows a feature-based architecture with clear separation of concerns between UI, business logic, and data access layers.

### Key Principles

1. **Contract-First**: All API interactions follow the frozen API contract
2. **Modularity**: Feature-based organization for maintainability
3. **Type Safety**: Full TypeScript coverage for compile-time safety
4. **Performance**: Code splitting, lazy loading, and optimized builds
5. **Accessibility**: WCAG-compliant components and keyboard navigation
6. **Testability**: Unit and E2E tests with high coverage

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  UI      │  │  State  │  │  Routing │  │  API     │ │
│  │  Layer   │  │  Mgmt   │  │  Layer   │  │  Client  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
└──────────────────────┬───────────────────────────────────┘
                       │
                       │ HTTP/REST
                       │
┌──────────────────────▼───────────────────────────────────┐
│              Backend-for-Frontend (BFF)                   │
│  ┌────────────────────────────────────────────────────┐  │
│  │  Request Routing & Transformation                 │  │
│  │  - Role-based headers                              │  │
│  │  - Request ID generation                            │  │
│  │  - Error handling                                   │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────────────────┘
                       │
                       │ HTTP/REST
                       │
        ┌──────────────┴──────────────┐
        │                             │
┌───────▼────────┐          ┌─────────▼────────┐
│  JSON Server    │          │   .NET Mock API  │
│  Mock API       │          │   (Docker)       │
│  (Port 3001)    │          │   (Port 8081)    │
└─────────────────┘          └──────────────────┘
```

### Component Layers

1. **Presentation Layer**: React components and UI
2. **Business Logic Layer**: Custom hooks and state management
3. **Data Access Layer**: API client and endpoint functions
4. **Infrastructure Layer**: BFF, mock APIs, Docker services

## Frontend Architecture

### Feature-Based Structure

The frontend is organized by features, not by technical layers:

```
src/
├── features/
│   ├── calls/          # Call management feature
│   │   ├── components/
│   │   ├── hooks/
│   │   └── types/
│   ├── dashboard/
│   ├── upload/
│   └── ...
├── components/         # Shared components
│   ├── ui/            # shadcn/ui components
│   ├── layout/         # Layout components
│   └── common/         # Common utilities
├── api/               # API client and endpoints
├── store/             # Global state (Zustand)
├── hooks/             # Shared custom hooks
├── types/             # Shared TypeScript types
├── constants/         # Application constants
└── lib/               # Utilities and helpers
```

### Benefits of Feature-Based Architecture

- **Co-location**: Related code lives together
- **Scalability**: Easy to add new features
- **Maintainability**: Clear boundaries and responsibilities
- **Testability**: Features can be tested in isolation

### Component Hierarchy

```
App
├── ThemeProvider
├── BrowserRouter
│   └── Routes
│       ├── RolePicker (entry)
│       ├── MainLayout
│       │   ├── Header
│       │   ├── Sidebar
│       │   └── Content
│       │       ├── CallLibrary
│       │       ├── CallDetail
│       │       ├── Dashboard
│       │       └── ...
│       └── ProtectedAdminRoute
│           └── AdminPages
```

## Backend-for-Frontend (BFF)

### Purpose

The BFF serves as an intermediary between the frontend and mock APIs, providing:

1. **Request Routing**: Routes requests to appropriate mock API (JSON Server or .NET)
2. **Header Injection**: Adds role-based headers (`x-user-id`, `x-role-id`, `x-role-name`)
3. **Request ID Generation**: Generates and propagates request IDs for tracing
4. **Error Transformation**: Standardizes error responses
5. **Logging**: Centralized request/response logging

### BFF Architecture

```
Frontend Request
    │
    ▼
BFF (Port 3002)
    │
    ├── Request Interceptor
    │   ├── Generate Request ID
    │   ├── Add Role Headers
    │   └── Log Request
    │
    ├── Route to Mock API
    │   ├── JSON Server Client (Port 3001)
    │   └── .NET API Client (Port 8081)
    │
    └── Response Interceptor
        ├── Log Response
        ├── Transform Errors
        └── Return to Frontend
```

### BFF Configuration

The BFF is configured via environment variables:

- `PORT`: BFF server port (default: 3002)
- `NODE_ENV`: Environment (development/production)
- `LOG_LEVEL`: Logging level (debug/info/warn/error)
- `MOCK_API_URL`: .NET Mock API URL
- `JSON_SERVER_URL`: JSON Server URL
- `API_TIMEOUT`: Request timeout in milliseconds

## API Architecture

### API Client Configuration

The frontend uses Axios for HTTP requests with the following configuration:

```typescript
// src/api/client.ts
export const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),  // BFF URL or direct API URL
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});
```

### Request Interceptors

The API client includes request interceptors that:

1. **Add Role Headers**: Automatically inject `x-user-id`, `x-role-id`, `x-role-name` from profile store
2. **Allow Override**: Headers can be explicitly set to override defaults

### Response Interceptors

Response interceptors handle:

1. **Error Transformation**: Convert API errors to standardized `ApiError` format
2. **Request ID Logging**: Log request IDs for debugging
3. **Error Logging**: Log errors with context

### API Provider Selection

The application supports two mock API providers:

- **JSON Server**: Default provider, runs on port 3001
- **.NET API**: Alternative provider, runs on port 8081

Selection is controlled via `VITE_API_PROVIDER` environment variable.

### Direct API Access

The frontend can bypass the BFF and connect directly to mock APIs:

- `VITE_API_JSON_SERVER_URL`: Direct JSON Server URL
- `VITE_API_DOTNET_URL`: Direct .NET API URL

**Note**: Direct access is primarily for development/testing. Production should use BFF.

## State Management

### Zustand Store

The application uses **Zustand** for global state management. Key stores:

#### Profile Store

```typescript
// src/store/profileStore.ts
interface ProfileState {
  selectedProfile: Profile | null;
  availableProfiles: Profile[];
  setSelectedProfile: (profile: Profile) => void;
  // ...
}
```

**Usage:**
- Stores selected user profile/role
- Manages role-based access control
- Provides profile data for API headers

#### Other Stores

Additional stores may be created for:
- UI state (modals, sidebars, etc.)
- Feature-specific state
- Cache management

### Local State

For component-specific state, use React hooks:

- `useState`: Simple local state
- `useReducer`: Complex state logic
- Custom hooks: Reusable state logic

### Server State

For server data, use the `useApi` hook:

```typescript
const { data, loading, error, refetch } = useApi(getCalls);
```

This hook provides:
- Loading states
- Error handling
- Automatic refetching
- Type safety

## Routing

### React Router Configuration

The application uses **React Router v7** for client-side routing:

```typescript
// src/App.tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<RolePicker />} />
    <Route path="/calls" element={<CallLibrary />} />
    <Route path="/calls/:id" element={<CallDetail />} />
    {/* ... */}
  </Routes>
</BrowserRouter>
```

### Route Protection

Protected routes use the `ProtectedAdminRoute` component:

```typescript
<Route
  path="/admin"
  element={
    <ProtectedAdminRoute>
      <AdminPage />
    </ProtectedAdminRoute>
  }
/>
```

### Lazy Loading

Routes are lazy-loaded for code splitting:

```typescript
const CallLibrary = lazy(() =>
  import("./features/calls/components/CallLibrary").then((m) => ({
    default: m.CallLibrary,
  }))
);
```

## Styling Architecture

### Tailwind CSS

The application uses **Tailwind CSS** for utility-first styling:

- **Configuration**: `tailwind.config.js`
- **PostCSS**: `postcss.config.js`
- **Base Styles**: `src/index.css`

### shadcn/ui Components

UI components are built with **shadcn/ui**, which provides:

- Accessible components
- Customizable styling
- TypeScript support
- Dark mode support

### Component Styling Patterns

1. **Utility Classes**: Use Tailwind utilities for styling
2. **Component Variants**: Use `class-variance-authority` for variants
3. **CSS Modules**: For complex component-specific styles (if needed)

### Theme Support

The application supports light/dark themes using `next-themes`:

```typescript
<ThemeProvider>
  {/* App content */}
</ThemeProvider>
```

## Design Patterns

### Custom Hooks Pattern

Custom hooks encapsulate reusable logic:

```typescript
// src/hooks/useApi.ts
export function useApi<T, P extends unknown[] = []>(
  apiFunction: (...args: P) => Promise<T>
) {
  // Loading, error, and data management
}
```

### API Client Pattern

API functions are organized by feature:

```typescript
// src/api/endpoints/calls.ts
export async function getCalls(filters: CallFilters): Promise<CallsResponse> {
  const response = await apiClient.get('/calls', { params: filters });
  return response.data;
}
```

### Component Composition

Components are composed from smaller, reusable pieces:

```typescript
<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
  </CardHeader>
  <CardContent>
    {/* Content */}
  </CardContent>
</Card>
```

### Error Boundary Pattern

Error boundaries catch and handle React errors:

```typescript
<ErrorBoundary fallback={<ErrorFallback />}>
  <App />
</ErrorBoundary>
```

## Technology Stack

### Core Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18+ | UI framework |
| TypeScript | 5+ | Type safety |
| Vite | 5+ | Build tool |
| Zustand | 5+ | State management |
| React Router | 7+ | Routing |
| Axios | 1.13+ | HTTP client |

### UI Libraries

| Library | Purpose |
|---------|---------|
| Tailwind CSS | Utility-first CSS |
| shadcn/ui | Component library |
| Radix UI | Accessible primitives |
| Lucide React | Icons |
| Recharts | Charts |

### Development Tools

| Tool | Purpose |
|------|---------|
| Vitest | Unit testing |
| Playwright | E2E testing |
| ESLint | Linting |
| TypeScript | Type checking |
| Docker | Containerization |

## Data Flow

### Request Flow

```
User Action
    │
    ▼
Component Event Handler
    │
    ▼
Custom Hook (useApi)
    │
    ▼
API Function (getCalls)
    │
    ▼
API Client (Axios)
    │
    ├── Request Interceptor
    │   └── Add Headers
    │
    ▼
BFF (Backend-for-Frontend)
    │
    ├── Request Interceptor
    │   ├── Generate Request ID
    │   └── Log Request
    │
    ▼
Mock API (JSON Server or .NET)
    │
    ▼
Response
    │
    ├── Response Interceptor
    │   └── Transform Errors
    │
    ▼
API Client
    │
    ▼
Custom Hook
    │
    ▼
Component (Re-render)
```

### State Update Flow

```
User Action
    │
    ▼
Component Event Handler
    │
    ▼
Zustand Store Action
    │
    ▼
Store State Update
    │
    ▼
Subscribed Components Re-render
```

## Security Considerations

### Role-Based Access Control (RBAC)

- **Role Picker**: Users select roles at application entry (no real authentication)
- **Header Injection**: Role information sent via headers (`x-role-name`)
- **Route Protection**: Admin routes protected with `ProtectedAdminRoute`
- **UI Visibility**: Features hidden based on role

### API Security

- **CORS**: Configured in BFF and mock APIs
- **Headers**: Role headers added automatically
- **Error Handling**: Errors don't expose sensitive information
- **Request IDs**: Used for tracing without exposing internals

### Data Privacy

- **PII Redaction**: Personally identifiable information redacted in UI
- **Mock Data Only**: No real customer data used
- **Environment Variables**: Secrets stored in environment variables

### Build Security

- **Dependency Auditing**: `npm audit` run as part of checks
- **Type Safety**: TypeScript prevents many runtime errors
- **Linting**: ESLint catches security issues

## Additional Resources

- [Developer Guide](./DEVELOPER_GUIDE.md) - Setup and development instructions
- [API Integration Guide](./API_INTEGRATION.md) - API contract details
- [Deployment Guide](./DEPLOYMENT.md) - Deployment instructions
- [PRD](../PRD-Docs/Documents/PRD. AQUA MVP. Hackathon Outcome.md) - Product requirements

