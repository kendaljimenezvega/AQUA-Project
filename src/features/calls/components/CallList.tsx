import { useCalls } from '../hooks/useCalls'
import { CallCard } from './CallCard'
import { CallFilters } from './CallFilters'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/constants/routes'
import { Plus } from 'lucide-react'

export function CallList() {
  const { calls, loading, error } = useCalls()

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
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Calls"
        description="View and manage call recordings and analysis"
        action={
          <Button asChild>
            <a href={ROUTES.UPLOAD}>
              <Plus className="mr-2 h-4 w-4" />
              Upload Audio
            </a>
          </Button>
        }
      />
      <CallFilters />
      {calls.length === 0 ? (
        <EmptyState
          title="No calls found"
          description="Upload audio files to see call analysis results here."
          action={
            <Button asChild>
              <a href={ROUTES.UPLOAD}>Upload Audio</a>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {calls.map((call) => (
            <CallCard key={call.id} call={call} />
          ))}
        </div>
      )}
    </div>
  )
}

