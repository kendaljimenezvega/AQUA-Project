/**
 * Upload-related types for progress tracking
 */

export enum FileStatus {
  QUEUED = 'queued',
  PROCESSING = 'processing',
  DONE = 'done',
  FAILED = 'failed',
}

export interface FileUploadStatus {
  file: File
  fileId: string
  status: FileStatus
  progress: number // 0-100
  bytesUploaded: number
  totalBytes: number
  error: string | null
  startTime: number | null
  endTime: number | null
  callId?: string // File ID returned from server
}

export interface BatchUploadStatus {
  files: FileUploadStatus[]
  totalProgress: number // 0-100
  completedCount: number
  totalCount: number
  isUploading: boolean
  transactionId: string | null
}

export interface UploadProgressCallback {
  (fileId: string, progress: number, status: FileStatus): void
}

