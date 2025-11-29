import { useParams, Link } from 'react-router-dom'
import { useCallDetail } from '../hooks/useCallDetail'
import { TranscriptionView } from './TranscriptionView'
import { ScoreCardView } from './ScoreCardView'
import { SentimentAnalysisView } from './SentimentAnalysisView'
import { PageHeader } from '@/components/common/PageHeader'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatFileSize } from '@/lib/formatters'
import { ROUTES } from '@/constants/routes'
import { ArrowLeft } from 'lucide-react'

export function CallDetail() {
  const { id } = useParams<{ id: string }>()
  const { call, loading, error } = useCallDetail(id || '')

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !call) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Card>
          <CardContent className="pt-6">
            <p className="text-destructive mb-4">{error || 'Call not found'}</p>
            <Button asChild>
              <Link to={ROUTES.CALLS}>Back to Calls</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={ROUTES.CALLS}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <PageHeader
          title={call.audioName}
          description={`Call analysis for ${call.agentName}`}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Agent</p>
              <p className="font-medium">{call.agentName}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">File Size</p>
              <p className="font-medium">
                {formatFileSize(call.audioSize * 1024 * 1024)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Process Date</p>
              <p className="font-medium">{formatDate(call.processDate)}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge
            variant={
              call.anomaly.flag === 'Red'
                ? 'destructive'
                : call.anomaly.flag === 'Yellow'
                ? 'secondary'
                : 'default'
            }
          >
            {call.anomaly.flag}
          </Badge>
          {call.anomaly.justification.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {call.anomaly.justification.join(', ')}
            </span>
          )}
        </div>

        <TranscriptionView transcription={call.transcription} />
        <ScoreCardView scoreCard={call.scoreCard} />
        <SentimentAnalysisView
          sentimentAnalysis={call.sentimentAnalisys}
        />
      </div>
    </div>
  )
}

