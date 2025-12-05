import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { redactPII } from '@/lib/pii-redaction'
import type { SentimentAnalysisData } from '@/types'

interface SentimentAnalysisViewProps {
  sentimentAnalysis: SentimentAnalysisData
}

export function SentimentAnalysisView({
  sentimentAnalysis,
}: SentimentAnalysisViewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentiment Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {sentimentAnalysis.sentiment.map((sentiment, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">{sentiment.speaker}</h4>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">
                    Average: {sentiment.averageScore.toFixed(1)}
                  </Badge>
                  <Badge
                    variant={
                      sentiment.trend === 'improving'
                        ? 'default'
                        : sentiment.trend === 'declining'
                        ? 'destructive'
                        : 'secondary'
                    }
                  >
                    {sentiment.trend}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2">
                {sentiment.evidences.map((evidence, idx) => (
                  <div key={idx} className="p-3 border rounded-lg">
                    <p className="text-sm mb-2">"{redactPII(evidence.quote)}"</p>
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="outline">Score: {evidence.score}</Badge>
                      <span className="text-muted-foreground">
                        {redactPII(evidence.justification)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {sentimentAnalysis.summary && (
            <div className="pt-4 border-t">
              <h4 className="font-semibold mb-2">Summary</h4>
              <p className="text-sm text-muted-foreground">
                {redactPII(sentimentAnalysis.summary)}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

