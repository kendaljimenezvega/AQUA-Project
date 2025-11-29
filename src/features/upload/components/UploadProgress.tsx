import { Card, CardContent } from '@/components/ui/card'

interface UploadProgressProps {
  progress: number
  loading: boolean
}

export function UploadProgress({ progress, loading }: UploadProgressProps) {
  if (!loading && progress === 0) {
    return null
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Uploading...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

