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
  // Frontend API connections disabled for now
  // Return a placeholder that will cause requests to fail gracefully
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:0' // Port 0 = invalid, will fail connection

  // When ready to connect, uncomment below:
  // const provider = import.meta.env.VITE_API_PROVIDER || 'json-server'
  // if (provider === 'dotnet') {
  //   return import.meta.env.VITE_API_DOTNET_URL || 'http://localhost:8081'
  // }
  // return import.meta.env.VITE_API_JSON_SERVER_URL || 'http://localhost:3001'
}

export function isJsonServerProvider(): boolean {
  return (import.meta.env.VITE_API_PROVIDER || 'json-server') === 'json-server'
}

export function isDotNetProvider(): boolean {
  return import.meta.env.VITE_API_PROVIDER === 'dotnet'
}

