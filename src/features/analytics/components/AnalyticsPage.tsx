import { useState } from 'react'
import { AnalyticsHeader } from '@/components/analytics/analytics-header'
import { SummaryKPIs } from '@/components/analytics/summary-kpis'
import { QACategoriesPerformance } from '@/components/analytics/qa-categories-performance'
import { AIHumanAlignment } from '@/components/analytics/ai-human-alignment'
import { useStatistics } from '../hooks/useStatistics'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { StatisticsFilters } from '@/types/statistics'

export function AnalyticsPage() {
  const [filters, setFilters] = useState<StatisticsFilters>({})
  const { statistics, loading, error, refetch } = useStatistics(filters)

  // Loading state
  if (loading) {
    return (
      <div
        data-testid="analytics-page-loading"
        aria-live="polite"
        aria-busy="true"
        aria-label="Loading statistics"
        className="flex items-center justify-center min-h-[400px]"
      >
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <AnalyticsHeader filters={filters} onFiltersChange={setFilters} />
        <Card data-testid="analytics-page-error">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div
                role="alert"
                aria-live="assertive"
                aria-atomic="true"
                className="text-destructive mb-4"
              >
                {error}
              </div>
              <Button onClick={refetch} variant="outline">
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Empty state - when no data matches filters
  if (!statistics || statistics.data.totalCalls === 0) {
    return (
      <div className="space-y-6">
        <AnalyticsHeader filters={filters} onFiltersChange={setFilters} />
        <EmptyState
          title="No statistics available"
          description="No call data matches the current filters. Try adjusting your date range or filter criteria."
        />
      </div>
    )
  }

  // Success state - render statistics
  return (
    <div data-testid="analytics-page" className="space-y-6">
      <AnalyticsHeader filters={filters} onFiltersChange={setFilters} />
      <SummaryKPIs statistics={statistics} />
      <QACategoriesPerformance statistics={statistics} />
      <AIHumanAlignment statistics={statistics} />
    </div>
  )
}

