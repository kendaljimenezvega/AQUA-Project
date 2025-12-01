/**
 * Uploads Service
 * Handles audio file uploads with validation and forwarding to Mock API
 */

import { mockApiClient } from '../clients/mock-api.client';
import * as referenceService from './reference.service';
import { logger } from '../utils/logger';
import type {
  UploadMetadata,
  UploadResult,
  UploadFileResult,
  UploadStatusResponse,
} from '../types/uploads.types';
import type { IngestAudioResponse } from '../types/api.types';

/**
 * Custom error for validation failures
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Map state from Mock API to our status format
 */
function mapState(state: string): 'queued' | 'processing' | 'done' | 'failed' {
  const stateMap: Record<string, 'queued' | 'processing' | 'done' | 'failed'> = {
    Ingested: 'queued',
    Processing: 'processing',
    Completed: 'done',
    Failed: 'failed',
  };

  return stateMap[state] || 'queued';
}

/**
 * Validate that metadata references exist in reference data
 */
async function validateMetadata(metadata: UploadMetadata): Promise<void> {
  const [agentsResponse, companiesResponse, projectsResponse] = await Promise.all([
    referenceService.getAgents(),
    referenceService.getCompanies(),
    referenceService.getProjects(),
  ]);

  const agents = agentsResponse.data;
  const companies = companiesResponse.data;
  const projects = projectsResponse.data;

  if (!agents.find((a) => a.id === metadata.agentId)) {
    throw new ValidationError(`Invalid agentId: ${metadata.agentId}. Agent not found.`);
  }

  if (!companies.find((c) => c.id === metadata.companyId)) {
    throw new ValidationError(`Invalid companyId: ${metadata.companyId}. Company not found.`);
  }

  if (!projects.find((p) => p.id === metadata.projectId)) {
    throw new ValidationError(`Invalid projectId: ${metadata.projectId}. Project not found.`);
  }
}

/**
 * Process audio file upload
 */
export async function processUpload(
  files: Express.Multer.File[],
  metadata: UploadMetadata
): Promise<UploadResult> {
  // 1. Validate metadata references exist
  await validateMetadata(metadata);

  // 2. Validate files are present
  if (!files || files.length === 0) {
    throw new ValidationError('No files provided');
  }

  // 3. Validate total batch size
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  if (totalSize > 300 * 1024 * 1024) {
    throw new ValidationError('Total batch size exceeds 300 MB limit');
  }

  // 4. Convert Multer files to file objects with metadata for Mock API client
  const fileObjects = files.map((file) => ({
    buffer: file.buffer,
    filename: file.originalname,
  }));

  // 5. Forward to Mock API
  let response: IngestAudioResponse;
  try {
    response = await mockApiClient.ingestAudio(fileObjects);
  } catch (error) {
    logger.error({ err: error, metadata }, 'Failed to ingest audio to Mock API');
    throw new Error(
      `Failed to upload audio files: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  // 6. Transform and return response
  const results: UploadFileResult[] = response.results.map((r) => ({
    fileId: r.callId,
    fileName: r.fileName,
    status: mapState(r.state),
    sizeMB: r.sizeMB,
  }));

  return {
    transactionId: response.transactionId,
    totalFiles: response.totalFiles,
    successful: response.successful,
    failed: response.failed,
    results,
    errors: response.errors,
  };
}

/**
 * Get upload status by transaction ID
 */
export async function getUploadStatus(transactionId: string): Promise<UploadStatusResponse> {
  try {
    const audios = await mockApiClient.getAudios(transactionId);

    if (audios.length === 0) {
      throw new Error(`No audio files found for transactionId: ${transactionId}`);
    }

    // Transform audio responses to upload status
    const results: UploadFileResult[] = audios.map((audio) => ({
      fileId: audio.id || audio.transactionId,
      fileName: audio.fileName || 'unknown',
      status: 'done', // If audio exists, it's done
      sizeMB: 0, // Size not available in AudioResponse
    }));

    return {
      transactionId,
      totalFiles: audios.length,
      successful: audios.length,
      failed: 0,
      results,
      errors: [],
    };
  } catch (error) {
    logger.error({ err: error, transactionId }, 'Failed to get upload status');
    throw new Error(
      `Failed to retrieve upload status: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

