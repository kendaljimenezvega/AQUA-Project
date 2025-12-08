import { Link } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate, formatFileSize } from '@/lib/formatters'
import { redactPII } from '@/lib/pii-redaction'
import { ROUTES } from '@/constants/routes'
import type { Call } from '@/types'

interface CallCardProps {
  call: Call
}

export function CallCard({ call }: CallCardProps) {
  const score = call.scoreCard.groups.reduce(
    (total, group) =>
      total + group.questions.reduce((sum, q) => sum + q.score, 0),
    0
  )
  const maxScore = call.scoreCard.groups.reduce(
    (total, group) =>
      total + group.questions.reduce((sum, q) => sum + q.maxPoint, 0),
    0
  )

  return (
    <Link to={ROUTES.CALL_DETAIL(call.callId)}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{call.audioName}</CardTitle>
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
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Agent:</span>
              <span className="font-medium">{call.agentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Score:</span>
              <span className="font-medium">
                {score}/{maxScore}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">File Size:</span>
              <span className="font-medium">
                {formatFileSize(call.audioSize * 1024 * 1024)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date:</span>
              <span className="font-medium">{formatDate(call.processDate)}</span>
            </div>
            {call.anomaly.justification.length > 0 && (
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">
                  Issues: {call.anomaly.justification.map(redactPII).join(', ')}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

