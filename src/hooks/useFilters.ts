import { useState, useCallback } from 'react'

export function useFilters<T extends Record<string, unknown>>(
  initialFilters: T
) {
  const [filters, setFilters] = useState<T>(initialFilters)

  const updateFilter = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }))
    },
    []
  )

  const updateFilters = useCallback((newFilters: Partial<T>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [initialFilters])

  const clearFilters = useCallback(() => {
    setFilters({} as T)
  }, [])

  return {
    filters,
    updateFilter,
    updateFilters,
    resetFilters,
    clearFilters,
  }
}

