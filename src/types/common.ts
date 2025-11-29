/**
 * Common shared types
 */

export interface BaseEntity {
  id: string
}

export interface PaginationParams {
  page?: number
  page_size?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  page_size: number
}

export interface ApiError {
  message: string
  code?: string
  details?: unknown
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error'

