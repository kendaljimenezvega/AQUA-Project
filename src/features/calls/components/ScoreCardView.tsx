import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatScore } from '@/lib/formatters'
import { redactPII } from '@/lib/pii-redaction'
import type { ScoreCard } from '@/types'

interface ScoreCardViewProps {
  scoreCard: ScoreCard
}

export function ScoreCardView({ scoreCard }: ScoreCardViewProps) {
  const totalScore = scoreCard.groups.reduce(
    (total, group) =>
      total + group.questions.reduce((sum, q) => sum + q.score, 0),
    0
  )
  const maxScore = scoreCard.groups.reduce(
    (total, group) =>
      total + group.questions.reduce((sum, q) => sum + q.maxPoint, 0),
    0
  )
  const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Score Card</CardTitle>
          <div className="text-right">
            <div className="text-2xl font-bold">
              {formatScore(totalScore, maxScore)}
            </div>
            <div className="text-sm text-muted-foreground">
              {percentage.toFixed(1)}%
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {scoreCard.groups.map((group) => (
            <div key={group.groupId} className="space-y-3">
              <h4 className="font-semibold text-lg">{group.groupName}</h4>
              <div className="space-y-2">
                {group.questions.map((question) => (
                  <div
                    key={question.id}
                    className="p-4 border rounded-lg space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <p className="text-sm font-medium flex-1">
                        {question.text}
                      </p>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge
                          variant={
                            question.result === 'Pass' ? 'default' : 'destructive'
                          }
                        >
                          {question.result}
                        </Badge>
                        <span className="text-sm font-medium">
                          {formatScore(question.score, question.maxPoint)}
                        </span>
                      </div>
                    </div>
                    {question.justification && (
                      <p className="text-xs text-muted-foreground">
                        {redactPII(question.justification)}
                      </p>
                    )}
                    {question.evidences.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <p className="text-xs font-medium">Evidence:</p>
                        {question.evidences.map((evidence, idx) => (
                          <div
                            key={idx}
                            className="text-xs bg-muted p-2 rounded"
                          >
                            <span className="font-medium">
                              {evidence.speaker} (Turn {evidence.turnIndex}):
                            </span>{' '}
                            "{redactPII(evidence.quote)}"
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

