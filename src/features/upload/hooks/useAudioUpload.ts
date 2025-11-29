import { useState } from 'react'
import { ingestAudio } from '@/api/audio'
import { handleApiError } from '@/api/client'
import type { IngestAudioResponse } from '@/types'

export function useAudioUpload() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<IngestAudioResponse | null>(null)
  const [progress, setProgress] = useState(0)

  const upload = async (files: File[]) => {
    setLoading(true)
    setError(null)
    setResult(null)
    setProgress(0)

    try {
      // Validate files
      const validFiles = files.filter((file) => {
        const isValid = file.type === 'audio/mpeg' || file.name.endsWith('.mp3')
        if (!isValid) {
          setError(`File ${file.name} is not a valid MP3 file`)
        }
        return isValid
      })

      if (validFiles.length === 0) {
        throw new Error('No valid MP3 files to upload')
      }

      setProgress(50)
      const response = await ingestAudio(validFiles)
      setResult(response)
      setProgress(100)

      if (response.failed > 0) {
        setError(`Some files failed to upload: ${response.errors.join(', ')}`)
      }
    } catch (err) {
      const apiError = handleApiError(err)
      setError(apiError.message)
      setProgress(0)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setLoading(false)
    setError(null)
    setResult(null)
    setProgress(0)
  }

  return {
    upload,
    loading,
    error,
    result,
    progress,
    reset,
  }
}

