import { useState, useRef, useCallback, useEffect } from "react";
import {
  validateFile,
  validateFiles,
  checkDuplicate,
  type FileValidationResult,
} from "@/lib/validators";
import { getAudioDuration } from "../utils/audio-duration";
import type { SelectedFile, FileStatus } from "../types";

export function useFileUpload() {
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragCounterRef = useRef(0);
  const selectedFilesRef = useRef<SelectedFile[]>([]);
  const processingQueueRef = useRef<Promise<void>>(Promise.resolve());
  const isModalOpenRef = useRef<boolean>(false);

  const updateSelectedFilesState = useCallback(
    (updater: (prev: SelectedFile[]) => SelectedFile[]) => {
      setSelectedFiles((prev) => {
        const updated = updater(prev);
        selectedFilesRef.current = updated;
        return updated;
      });
    },
    []
  );

  const generateFileId = useCallback(() => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  const processFiles = useCallback(
    async (
      files: FileList | File[],
      currentSelectedFiles: SelectedFile[]
    ): Promise<SelectedFile[]> => {
      const fileArray = Array.from(files);
      const newFiles: SelectedFile[] = [];
      const existingFiles = currentSelectedFiles.map((sf) => sf.file);

      for (const file of fileArray) {
        const fileValidation = validateFile(file);
        let validation = fileValidation;

        // FR2b: Check for duplicates (filename + size)
        if (validation.valid) {
          const duplicateCheck = checkDuplicate(file, existingFiles);
          if (!duplicateCheck.valid) {
            validation = duplicateCheck;
          } else {
            const batchFiles = newFiles.map((nf) => nf.file);
            const batchDuplicateCheck = checkDuplicate(file, batchFiles);
            if (!batchDuplicateCheck.valid) {
              validation = batchDuplicateCheck;
            }
          }
        }

        const fileId = generateFileId();
        let status: FileStatus = validation.valid ? "validating" : "failed";

        let duration: number | null = null;
        if (validation.valid) {
          try {
            duration = await getAudioDuration(file);
            status = "queued";
          } catch (error) {
            console.error("Failed to get duration:", error);
            status = "failed";
          }
        }

        newFiles.push({
          file,
          id: fileId,
          validation,
          duration,
          status,
          progress: 0,
        });
      }

      const allFiles = [...existingFiles, ...fileArray];
      const batchValidation = validateFiles(allFiles);

      if (!batchValidation.valid) {
        return newFiles.map((nf) => ({
          ...nf,
          validation: {
            valid: nf.validation.valid,
            error: nf.validation.error || batchValidation.error,
          },
          status: "failed" as FileStatus,
        }));
      }

      return newFiles;
    },
    [generateFileId]
  );

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      dragCounterRef.current = 0;

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const filesArray = Array.from(files);
        processingQueueRef.current = processingQueueRef.current
          .then(async () => {
            if (!isModalOpenRef.current) return;
            const currentFiles = selectedFilesRef.current;
            const newFiles = await processFiles(filesArray, currentFiles);
            if (!isModalOpenRef.current) return;
            const updated = [...currentFiles, ...newFiles];
            selectedFilesRef.current = updated;
            setSelectedFiles((prev) => [...prev, ...newFiles]);
          })
          .catch((error) => {
            if (!isModalOpenRef.current) return;
            console.error("Error processing dropped files:", error);
            return Promise.resolve();
          });
      }
    },
    [processFiles]
  );

  const handleFileInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        const filesArray = Array.from(files);
        processingQueueRef.current = processingQueueRef.current
          .then(async () => {
            if (!isModalOpenRef.current) return;
            const currentFiles = selectedFilesRef.current;
            const newFiles = await processFiles(filesArray, currentFiles);
            if (!isModalOpenRef.current) return;
            const updated = [...currentFiles, ...newFiles];
            selectedFilesRef.current = updated;
            setSelectedFiles((prev) => [...prev, ...newFiles]);
          })
          .catch((error) => {
            if (!isModalOpenRef.current) return;
            console.error("Error processing selected files:", error);
            return Promise.resolve();
          });
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    [processFiles]
  );

  const handleFileClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleRemoveFile = useCallback(
    (id: string) => {
      updateSelectedFilesState((prev) => prev.filter((f) => f.id !== id));
    },
    [updateSelectedFilesState]
  );

  const handleRetryFile = useCallback(
    async (id: string) => {
      const file = selectedFiles.find((f) => f.id === id);
      if (!file) return;

      const otherFiles = selectedFiles
        .filter((f) => f.id !== id)
        .map((sf) => sf.file);

      const fileValidation = validateFile(file.file);
      let validation = fileValidation;

      if (validation.valid) {
        const duplicateCheck = checkDuplicate(file.file, otherFiles);
        if (!duplicateCheck.valid) {
          validation = duplicateCheck;
        }
      }

      updateSelectedFilesState((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                status: validation.valid ? ("queued" as FileStatus) : ("failed" as FileStatus),
                progress: 0,
                validation,
              }
            : f
        )
      );
    },
    [selectedFiles, updateSelectedFilesState]
  );

  const reset = useCallback(() => {
    setSelectedFiles([]);
    selectedFilesRef.current = [];
    processingQueueRef.current = Promise.resolve();
    setIsDragging(false);
    dragCounterRef.current = 0;
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  const setModalOpen = useCallback((open: boolean) => {
    isModalOpenRef.current = open;
    if (!open) {
      reset();
    }
  }, [reset]);

  // Keep refs in sync
  useEffect(() => {
    selectedFilesRef.current = selectedFiles;
  }, [selectedFiles]);

  return {
    selectedFiles,
    setSelectedFiles: updateSelectedFilesState,
    isDragging,
    fileInputRef,
    handleDragEnter,
    handleDragLeave,
    handleDragOver,
    handleDrop,
    handleFileInputChange,
    handleFileClick,
    handleRemoveFile,
    handleRetryFile,
    setModalOpen,
    reset,
  };
}

