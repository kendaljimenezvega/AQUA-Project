import { AnalyticsHeader } from '@/components/analytics/analytics-header'
import { SummaryKPIs } from '@/components/analytics/summary-kpis'
import { QACategoriesPerformance } from '@/components/analytics/qa-categories-performance'
import { AIHumanAlignment } from '@/components/analytics/ai-human-alignment'

export function AnalyticsPage() {
  return (
    <div className="space-y-6">
      <AnalyticsHeader />
      <SummaryKPIs />
      <QACategoriesPerformance />
      <AIHumanAlignment />
    </div>
  )
}

