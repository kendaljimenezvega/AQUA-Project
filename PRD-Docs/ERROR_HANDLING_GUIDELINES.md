# Error Handling Guidelines

This document outlines the standardized error handling patterns for the AQUA MVP frontend application.

## Overview

All error handling in the application should follow these patterns to ensure consistency and maintainability.

## Components

### 1. ErrorDisplay Component

Use the `ErrorDisplay` component for displaying API errors and other error states:

```tsx
import { ErrorDisplay } from '@/components/common/ErrorDisplay'

// Basic usage
<ErrorDisplay message="Failed to load data" />

// With retry functionality
<ErrorDisplay
  message="Failed to load data"
  onRetry={() => refetch()}
/>
```

**Location:** `src/components/common/ErrorDisplay.tsx`

### 2. ErrorBoundary Component

Use `ErrorBoundary` to catch React component errors:

```tsx
import { ErrorBoundary } from '@/components/common/ErrorBoundary'

<ErrorBoundary>
  <YourComponent />
</ErrorBoundary>
```

**Location:** `src/components/common/ErrorBoundary.tsx`

### 3. handleApiError Function

Always use `handleApiError` when catching API errors:

```tsx
import { handleApiError } from '@/api/client'

try {
  const data = await getCalls()
  // Handle success
} catch (err) {
  const apiError = handleApiError(err)
  setError(apiError.message)
}
```

**Location:** `src/api/client.ts`

## Patterns

### API Calls in Hooks

When creating custom hooks for API calls, follow this pattern:

```tsx
import { handleApiError } from '@/api/client'
import { ErrorDisplay } from '@/components/common/ErrorDisplay'

export function useMyData() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await getMyData()
      setData(result)
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
      setData(null) // Clear data on error
    } finally {
      setLoading(false)
    }
  }, [])

  return { data, loading, error, refetch: fetchData }
}
```

### Component Error Display

In components, display errors consistently:

```tsx
function MyComponent() {
  const { data, loading, error, refetch } = useMyData()

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorDisplay message={error} onRetry={refetch} />
  if (!data) return <EmptyState />

  return <div>{/* Your content */}</div>
}
```

## Best Practices

1. **Always use `handleApiError`** - Never manually parse error objects
2. **Show user-friendly messages** - Use `ErrorDisplay` for consistent UI
3. **Provide retry options** - Include `onRetry` when appropriate
4. **Clear data on error** - Set data to `null` or empty array when errors occur
5. **Handle loading states** - Always show loading indicators during API calls
6. **Use ErrorBoundary** - Wrap major sections with ErrorBoundary for React errors

## Error Types

### API Errors
- Network failures
- HTTP errors (4xx, 5xx)
- Timeout errors
- Invalid responses

### React Errors
- Component render errors
- Unhandled exceptions
- Use ErrorBoundary to catch these

## Examples

### Example 1: Simple API Call

```tsx
function CallsList() {
  const { calls, loading, error, refetch } = useCalls()

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorDisplay message={error} onRetry={refetch} />

  return <CallsTable calls={calls} />
}
```

### Example 2: Form Submission

```tsx
async function handleSubmit(data: FormData) {
  try {
    await createAgent(data)
    toast.success('Agent created successfully')
    onSuccess()
  } catch (err) {
    const apiError = handleApiError(err)
    toast.error(apiError.message)
  }
}
```

## Migration Guide

If you have existing error handling that doesn't follow these patterns:

1. Replace inline error displays with `ErrorDisplay`
2. Wrap API error handling with `handleApiError`
3. Add `ErrorBoundary` around major feature sections
4. Ensure all hooks follow the standard pattern

## Questions?

If you're unsure about error handling, refer to:
- `src/features/calls/hooks/useCalls.ts` - Example hook
- `src/components/common/ErrorDisplay.tsx` - Error display component
- `src/api/client.ts` - Error handling utilities








