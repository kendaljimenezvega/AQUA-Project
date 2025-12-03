import { apiClient } from "./client";
import { endpoints } from "./endpoints";
import { buildQueryString } from "@/lib/api-helpers";
import type { IngestAudioResponse, AudioResponse } from "@/types";

export interface UploadMetadata {
  agentId: string;
  companyId: string;
  projectId: string;
}

export interface UploadOptions {
  onProgress?: (fileIndex: number, progress: number) => void;
  onFileStart?: (fileIndex: number) => void;
  onFileComplete?: (fileIndex: number, callId?: string) => void;
  onFileError?: (fileIndex: number, error: string) => void;
  signal?: AbortSignal;
}

/**
 * Upload files with progress tracking using XMLHttpRequest
 * The BFF endpoint accepts all files in a single request
 */
export function ingestAudio(
  files: File[],
  metadata: UploadMetadata,
  options?: UploadOptions
): Promise<IngestAudioResponse> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    // Add all files
    files.forEach((file) => {
      formData.append("audioFiles", file);
    });

    // Add metadata
    formData.append("agentId", metadata.agentId);
    formData.append("companyId", metadata.companyId);
    formData.append("projectId", metadata.projectId);

    // Handle abort signal
    if (options?.signal) {
      options.signal.addEventListener("abort", () => {
        xhr.abort();
        reject(new Error("Upload cancelled"));
      });
    }

    // Track overall upload progress
    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && options?.onProgress) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        // Distribute progress across all files (simplified approach)
        // In a real scenario, you might want more granular tracking
        files.forEach((_, index) => {
          options.onProgress?.(index, percentComplete);
        });
      }
    });

    // Handle completion
    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText) as IngestAudioResponse;

          // Notify completion for each file
          response.results.forEach((result) => {
            if (options?.onFileComplete) {
              const fileIndex = files.findIndex(
                (f) => f.name === result.fileName
              );
              if (fileIndex !== -1) {
                options.onFileComplete(fileIndex, result.callId);
              }
            }
          });

          resolve(response);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Failed to parse response";
          // Notify error for all files
          files.forEach((_, index) => {
            options?.onFileError?.(index, errorMessage);
          });
          reject(error);
        }
      } else {
        const error = `Server error: ${xhr.status} ${xhr.statusText}`;
        // Notify error for all files
        files.forEach((_, index) => {
          options?.onFileError?.(index, error);
        });
        reject(new Error(error));
      }
    });

    // Handle errors
    xhr.addEventListener("error", () => {
      const error = "Network error occurred";
      files.forEach((_, index) => {
        options?.onFileError?.(index, error);
      });
      reject(new Error(error));
    });

    xhr.addEventListener("timeout", () => {
      const error = "Network timeout. Please check connection and retry.";
      files.forEach((_, index) => {
        options?.onFileError?.(index, error);
      });
      reject(new Error(error));
    });

    // Start upload
    xhr.open("POST", endpoints.uploads());
    xhr.timeout = 300000; // 5 minutes timeout

    // Notify start for all files
    files.forEach((_, index) => {
      options?.onFileStart?.(index);
    });

    xhr.send(formData);
  });
}

/**
 * Get audio by transaction ID
 */
export async function getAudio(
  transactionId?: string
): Promise<AudioResponse[]> {
  const queryString = transactionId ? buildQueryString({ transactionId }) : "";
  const response = await apiClient.get<AudioResponse[]>(
    `${endpoints.audios()}${queryString}`
  );
  return response.data;
}
