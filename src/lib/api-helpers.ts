/**
 * API helper functions
 */

export function buildQueryString(params: Record<string, string | number | boolean | null | undefined>): string {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      searchParams.append(key, String(value))
    }
  })

  const queryString = searchParams.toString()
  return queryString ? `?${queryString}` : ''
}

export function getApiBaseUrl(): string {
  // Use environment variable if set, otherwise default to BFF port
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL
  }

  // Default to BFF (Backend-for-Frontend) on port 3002
  // The BFF proxies requests to either JSON Server or .NET API
  return 'http://localhost:3002'
}

export function isJsonServerProvider(): boolean {
  return (import.meta.env.VITE_API_PROVIDER || 'json-server') === 'json-server'
}

export function isDotNetProvider(): boolean {
  return import.meta.env.VITE_API_PROVIDER === 'dotnet'
}

