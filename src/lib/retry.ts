/**
 * Retry utility with exponential backoff
 */

export interface RetryConfig {
  maxAttempts: number
  backoffMs: number
  backoffMultiplier: number
  onRetry?: (attempt: number, error: unknown) => void
}

const DEFAULT_CONFIG: RetryConfig = {
  maxAttempts: 3,
  backoffMs: 1000,
  backoffMultiplier: 2,
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  let lastError: unknown

  for (let attempt = 0; attempt < finalConfig.maxAttempts; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error

      // Don't retry on certain errors
      if (error && typeof error === 'object' && 'code' in error) {
        const errorCode = (error as { code?: string }).code
        // Don't retry on client errors (4xx) except 429
        if (errorCode && errorCode.startsWith('4') && errorCode !== '429') {
          throw error
        }
      }

      // If this is the last attempt, throw the error
      if (attempt === finalConfig.maxAttempts - 1) {
        throw error
      }

      // Calculate delay with exponential backoff
      const delay =
        finalConfig.backoffMs * Math.pow(finalConfig.backoffMultiplier, attempt)

      // Notify about retry
      if (finalConfig.onRetry) {
        finalConfig.onRetry(attempt + 1, error)
      }

      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }

  throw lastError
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false
  }

  // Check for network errors
  if (
    'code' in error &&
    (error.code === 'ECONNABORTED' ||
      error.code === 'ERR_NETWORK' ||
      error.code === 'ETIMEDOUT')
  ) {
    return true
  }

  // Check for server errors (5xx)
  if ('statusCode' in error) {
    const statusCode = (error as { statusCode?: number }).statusCode
    if (statusCode && statusCode >= 500 && statusCode < 600) {
      return true
    }
    // Rate limiting (429) is retryable
    if (statusCode === 429) {
      return true
    }
  }

  // Check error message for timeout/network keywords
  if ('message' in error) {
    const message = String((error as { message?: string }).message).toLowerCase()
    if (
      message.includes('timeout') ||
      message.includes('network') ||
      message.includes('connection')
    ) {
      return true
    }
  }

  return false
}


