/**
 * Client for .NET Mock API
 * Handles audio ingestion and retrieval
 */

import { AxiosInstance } from 'axios';
import FormData from 'form-data';
import { createBaseClient, ClientConfig } from './base.client';
import { getConfig } from '../config';
import type {
  IngestAudioResponse,
  AudioResponse,
  AudioQueryParams,
} from '../types/api.types';

export class MockApiClient {
  private client: AxiosInstance;

  constructor(config?: Partial<ClientConfig>) {
    const appConfig = getConfig();
    const baseConfig: ClientConfig = {
      baseURL: config?.baseURL || appConfig.MOCK_API_URL,
      timeout: config?.timeout || appConfig.API_TIMEOUT,
      ...config,
    };

    this.client = createBaseClient(baseConfig);
  }

  /**
   * Ingest audio files to the .NET Mock API
   * @param files - Array of file paths or Buffer objects
   * @returns IngestAudioResponse with transaction details
   */
  async ingestAudio(files: Buffer[] | string[]): Promise<IngestAudioResponse>;
  /**
   * Ingest audio files to the .NET Mock API with file metadata
   * @param files - Array of file objects with buffer and filename
   * @returns IngestAudioResponse with transaction details
   */
  async ingestAudio(
    files: Array<{ buffer: Buffer; filename: string }>
  ): Promise<IngestAudioResponse>;
  async ingestAudio(
    files: Buffer[] | string[] | Array<{ buffer: Buffer; filename: string }>
  ): Promise<IngestAudioResponse> {
    try {
      const formData = new FormData();

      // Handle file objects with metadata
      if (files.length > 0 && typeof files[0] === 'object' && 'buffer' in files[0]) {
        (files as Array<{ buffer: Buffer; filename: string }>).forEach((file) => {
          formData.append('audioFiles', file.buffer, {
            filename: file.filename,
            contentType: 'audio/mpeg',
          });
        });
      } else {
        // Handle Buffer or string inputs (legacy support)
        files.forEach((file, index) => {
          if (Buffer.isBuffer(file)) {
            formData.append('audioFiles', file, {
              filename: `audio-${index}.mp3`,
              contentType: 'audio/mpeg',
            });
          } else if (typeof file === 'string') {
            // If it's a file path, FormData will handle it
            formData.append('audioFiles', file);
          }
        });
      }

      const response = await this.client.post<IngestAudioResponse>(
        '/IngestAudio',
        formData,
        {
          headers: {
            ...formData.getHeaders(),
          },
          maxContentLength: Infinity,
          maxBodyLength: Infinity,
        }
      );

      return response.data;
    } catch (error) {
      // Re-throw with context
      throw new Error(
        `Failed to ingest audio files: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get audio files by transaction ID
   * @param transactionId - Optional transaction ID to filter results
   * @returns AudioResponse array
   */
  async getAudios(transactionId?: string): Promise<AudioResponse[]> {
    try {
      const params: AudioQueryParams = {};
      if (transactionId) {
        params.transactionId = transactionId;
      }

      const response = await this.client.get<AudioResponse[]>('/Audios', {
        params,
      });

      return Array.isArray(response.data) ? response.data : [response.data];
    } catch (error) {
      throw new Error(
        `Failed to retrieve audio files: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Get a single audio by transaction ID
   * @param transactionId - Transaction ID
   * @returns AudioResponse or null if not found
   */
  async getAudioByTransactionId(transactionId: string): Promise<AudioResponse | null> {
    try {
      const audios = await this.getAudios(transactionId);
      return audios.length > 0 ? audios[0] : null;
    } catch (error) {
      throw new Error(
        `Failed to retrieve audio for transaction ${transactionId}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}

/**
 * Default instance using config from environment
 */
export const mockApiClient = new MockApiClient();

