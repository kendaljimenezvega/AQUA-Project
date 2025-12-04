import { z } from 'zod'

/**
 * Validation schemas using Zod
 */

export const emailSchema = z.string().email('Invalid email address')

export const phoneSchema = z.string().regex(/^[\d\s\-+()]+$/, 'Invalid phone number')

export const uuidSchema = z.string().uuid('Invalid UUID format')

export const transactionIdSchema = uuidSchema

export const callIdSchema = uuidSchema

/**
 * File validation constants
 */
export const MAX_FILE_SIZE = 300 * 1024 * 1024 // 300 MB per file
export const MAX_BATCH_SIZE = 300 * 1024 * 1024 // 300 MB total batch
export const MAX_FILES = 10
export const ALLOWED_FILE_TYPES = ['audio/mpeg', 'audio/mp3']
export const ALLOWED_EXTENSIONS = ['.mp3']

/**
 * File validation result
 */
export interface FileValidationResult {
  valid: boolean
  error?: string
}

/**
 * Validate if file is MP3
 */
export function validateFileType(file: File): FileValidationResult {
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'))
  const mimeType = file.type.toLowerCase()

  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Invalid file type: ${file.name}. Only MP3 files are allowed.`,
    }
  }

  if (!ALLOWED_FILE_TYPES.includes(mimeType) && mimeType !== '') {
    return {
      valid: false,
      error: `Invalid MIME type: ${file.name}. Expected audio/mpeg.`,
    }
  }

  return { valid: true }
}

/**
 * Validate file size
 */
export function validateFileSize(file: File): FileValidationResult {
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File too large: ${file.name}. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)} MB.`,
    }
  }

  return { valid: true }
}

/**
 * Validate batch size
 */
export function validateBatchSize(files: File[]): FileValidationResult {
  const totalSize = files.reduce((sum, file) => sum + file.size, 0)

  if (totalSize > MAX_BATCH_SIZE) {
    return {
      valid: false,
      error: `Total batch size exceeds ${MAX_BATCH_SIZE / (1024 * 1024)} MB limit.`,
    }
  }

  return { valid: true }
}

/**
 * Validate file count
 */
export function validateFileCount(files: File[]): FileValidationResult {
  if (files.length > MAX_FILES) {
    return {
      valid: false,
      error: `Maximum ${MAX_FILES} files allowed per batch.`,
    }
  }

  return { valid: true }
}

/**
 * Validate a single file (type and size)
 */
export function validateFile(file: File): FileValidationResult {
  const typeResult = validateFileType(file)
  if (!typeResult.valid) {
    return typeResult
  }

  const sizeResult = validateFileSize(file)
  if (!sizeResult.valid) {
    return sizeResult
  }

  return { valid: true }
}

/**
 * Check for duplicate files by filename and size
 * FR2b requirement: Validate duplicate by checksum or filename+size
 */
export function checkDuplicate(
  file: File,
  existingFiles: File[]
): FileValidationResult {
  const isDuplicate = existingFiles.some(
    (existingFile) =>
      existingFile.name === file.name && existingFile.size === file.size
  )

  if (isDuplicate) {
    return {
      valid: false,
      error: `Duplicate file detected: ${file.name}. A file with the same name and size already exists.`,
    }
  }

  return { valid: true }
}

/**
 * Validate multiple files (type, size, count, and batch size)
 */
export function validateFiles(files: File[]): FileValidationResult {
  const countResult = validateFileCount(files)
  if (!countResult.valid) {
    return countResult
  }

  for (const file of files) {
    const fileResult = validateFile(file)
    if (!fileResult.valid) {
      return fileResult
    }
  }

  const batchSizeResult = validateBatchSize(files)
  if (!batchSizeResult.valid) {
    return batchSizeResult
  }

  return { valid: true }
}

