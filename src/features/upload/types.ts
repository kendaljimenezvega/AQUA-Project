export type FileStatus = "queued" | "validating" | "processing" | "done" | "failed";

export interface SelectedFile {
  file: File;
  id: string;
  validation: FileValidationResult;
  duration: number | null; // in seconds
  status: FileStatus;
  progress: number; // 0-100
  callId?: string; // File ID returned from server after upload
}

export interface MetadataValues {
  agentId: string | null;
  companyId: string | null;
  projectId: string | null;
}

export interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload?: (files: File[], metadata: MetadataValues) => Promise<void>;
}

export type ImportCallsModalFile = {
  id: string;
  callDate: string;
  duration: string;
  agent: string;
  project: string;
  status: "Ready" | "Queued";
  fileId?: string;
};

import type { FileValidationResult } from "@/lib/validators";
