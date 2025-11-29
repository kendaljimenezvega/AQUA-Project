import { apiClient } from './client'
import { endpoints } from './endpoints'
import { buildQueryString } from '@/lib/api-helpers'
import type { IngestAudioRequest, IngestAudioResponse, AudioResponse } from '@/types'

/**
 * Ingest audio files
 * Note: This endpoint uses multipart/form-data, so we need special handling
 */
export async function ingestAudio(files: File[]): Promise<IngestAudioResponse> {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('audioFiles', file)
  })

  const response = await apiClient.post<IngestAudioResponse>(
    endpoints.ingestAudio(),
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  )
  return response.data
}

/**
 * Get audio by transaction ID
 */
export async function getAudio(transactionId?: string): Promise<AudioResponse[]> {
  const queryString = transactionId ? buildQueryString({ transactionId }) : ''
  const response = await apiClient.get<AudioResponse[]>(`${endpoints.audios()}${queryString}`)
  return response.data
}

