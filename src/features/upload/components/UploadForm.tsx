import { useState, useRef } from 'react'
import { useAudioUpload } from '../hooks/useAudioUpload'
import { UploadProgress } from './UploadProgress'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Upload, X, CheckCircle2, AlertCircle } from 'lucide-react'
import { formatFileSize } from '@/lib/formatters'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/constants/routes'

export function UploadForm() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const { upload, loading, error, result, progress, reset } = useAudioUpload()
  const navigate = useNavigate()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setSelectedFiles(files)
    reset()
  }

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return
    await upload(selectedFiles)
  }

  const handleReset = () => {
    setSelectedFiles([])
    reset()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleViewCalls = () => {
    navigate(ROUTES.CALLS)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload Audio"
        description="Upload MP3 audio files for analysis"
      />

      <Card>
        <CardHeader>
          <CardTitle>Select Audio Files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/mpeg,.mp3"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              id="audio-upload"
            />
            <label htmlFor="audio-upload">
              <Button variant="outline" asChild>
                <span>
                  <Upload className="mr-2 h-4 w-4" />
                  Choose Files
                </span>
              </Button>
            </label>
            <p className="text-sm text-muted-foreground mt-2">
              Select one or more MP3 audio files to upload
            </p>
          </div>

          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium">
                Selected Files ({selectedFiles.length})
              </h4>
              <div className="space-y-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedFiles.length > 0 && !loading && !result && (
            <div className="flex gap-2">
              <Button onClick={handleUpload} disabled={loading}>
                <Upload className="mr-2 h-4 w-4" />
                Upload Files
              </Button>
              <Button variant="outline" onClick={handleReset}>
                Clear
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {loading && <UploadProgress progress={progress} loading={loading} />}

      {error && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Upload Complete
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Files</p>
                <p className="text-2xl font-bold">{result.totalFiles}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Successful</p>
                <p className="text-2xl font-bold text-green-600">
                  {result.successful}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Failed</p>
                <p className="text-2xl font-bold text-red-600">
                  {result.failed}
                </p>
              </div>
            </div>

            {result.results.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Results</h4>
                <div className="space-y-2">
                  {result.results.map((r, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="text-sm font-medium">{r.fileName}</p>
                        <p className="text-xs text-muted-foreground">
                          Transaction ID: {r.transactionId}
                        </p>
                      </div>
                      <Badge
                        variant={r.state === 'Ingested' ? 'default' : 'destructive'}
                      >
                        {r.state}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handleViewCalls}>View Calls</Button>
              <Button variant="outline" onClick={handleReset}>
                Upload More
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

