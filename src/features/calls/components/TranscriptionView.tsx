import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Transcription } from '@/types'
import { redactPII } from '@/lib/pii-redaction'

interface TranscriptionViewProps {
  transcription: Transcription
}

export function TranscriptionView({ transcription }: TranscriptionViewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Transcription</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <p className="text-sm whitespace-pre-wrap">
              {redactPII(transcription.transcriptionText)}
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">Diarization</h4>
            <div className="space-y-2">
              {transcription.diarization.map((turn, index) => (
                <div
                  key={index}
                  className="flex gap-3 p-3 rounded-lg border"
                >
                  <div className="flex-shrink-0">
                    <Badge
                      variant={
                        turn.speaker === 'Agent' ? 'default' : 'secondary'
                      }
                    >
                      {turn.speaker}
                    </Badge>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{redactPII(turn.text)}</p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        Turn {turn.turnIndex}
                      </Badge>
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          turn.sentiment === 'Positive'
                            ? 'text-green-600'
                            : turn.sentiment === 'Negative'
                            ? 'text-red-600'
                            : ''
                        }`}
                      >
                        {turn.sentiment}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

