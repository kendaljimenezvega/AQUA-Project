import { useDashboard } from '../hooks/useDashboard'
import { DashboardStats } from './DashboardStats'
import { CallSummaryTable } from './CallSummaryTable'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Button } from '@/components/ui/button'

export function Dashboard() {
  const { callSummaries, stats, loading, error, refetch } = useDashboard()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={refetch}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of call analysis and performance metrics"
      />
      <DashboardStats
        totalCalls={stats.totalCalls}
        flaggedCalls={stats.flaggedCalls}
        averageScore={stats.averageScore}
      />
      <CallSummaryTable summaries={callSummaries} />
    </div>
  )
}

