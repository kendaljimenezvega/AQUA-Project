/**
 * Upload Middleware
 * Handles multipart/form-data file uploads with validation
 */

import multer from 'multer';
import path from 'path';
import type { Request } from 'express';

const MAX_BATCH_SIZE = 300 * 1024 * 1024; // 300 MB
const MAX_FILES = 10;

/**
 * Memory storage - files are kept in memory for forwarding to Mock API
 */
const storage = multer.memoryStorage();

/**
 * File filter to validate MP3 files only
 */
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (ext !== '.mp3' || mime !== 'audio/mpeg') {
    cb(
      new Error(
        `Invalid file type: ${file.originalname}. Only MP3 files (audio/mpeg) are allowed.`
      )
    );
    return;
  }

  cb(null, true);
};

/**
 * Multer middleware for handling audio file uploads
 * Accepts multiple files with field name 'audioFiles'
 */
export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_BATCH_SIZE, // Per file limit (we check total in route)
    files: MAX_FILES, // Max 10 files per batch
  },
}).array('audioFiles', MAX_FILES);

