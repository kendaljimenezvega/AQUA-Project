/**
 * Upload Types
 * Type definitions for audio upload endpoints
 */

export interface UploadMetadata {
  agentId: string;
  companyId: string;
  projectId: string;
}

export interface UploadFileResult {
  fileId: string;
  fileName: string;
  status: 'queued' | 'processing' | 'done' | 'failed';
  sizeMB: number;
  error?: string;
}

export interface UploadResult {
  transactionId: string;
  totalFiles: number;
  successful: number;
  failed: number;
  results: UploadFileResult[];
  errors: string[];
}

export interface UploadStatusResponse extends UploadResult {
  // Additional status information can be added here
}





