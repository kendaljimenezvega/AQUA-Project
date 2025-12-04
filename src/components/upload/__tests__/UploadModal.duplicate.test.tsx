import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkDuplicate } from "@/lib/validators";

/**
 * Unit tests for duplicate detection in UploadModal
 * The duplicate detection logic is tested via the checkDuplicate function
 * which is called in processFiles. Integration tests are complex due to
 * modal state management, so we focus on the core duplicate detection logic.
 */

describe("UploadModal - Duplicate Detection Integration (FR2b)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should use checkDuplicate function for duplicate detection", () => {
    // This test verifies that the duplicate detection function exists
    // and works correctly (detailed tests are in validators.duplicate.test.ts)
    const file1 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
    const file2 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(false);
    expect(result.error).toContain("Duplicate file detected");
  });

  it("should detect duplicates by filename and size combination", () => {
    const file1 = new File(["same"], "audio.mp3", { type: "audio/mpeg" });
    const file2 = new File(["same"], "audio.mp3", { type: "audio/mpeg" });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(false);
    expect(result.error).toContain("audio.mp3");
    expect(result.error).toContain("same name and size");
  });

  it("should not detect duplicate if only filename matches but size differs", () => {
    const file1 = new File(["small"], "test.mp3", { type: "audio/mpeg" });
    const file2 = new File(["larger content"], "test.mp3", {
      type: "audio/mpeg",
    });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(true);
  });

  describe("Batch duplicate detection - processFiles logic simulation", () => {
    /**
     * These tests simulate the processFiles function behavior to verify
     * that the fix correctly handles duplicate detection in batches.
     *
     * The fix ensures that:
     * - First file in batch is checked against empty array (no duplicates) → Accepted
     * - Second duplicate file is checked against already-processed files → Rejected
     *
     * Previously, both files were checked against all other files in batch,
     * causing the first file to also be marked as duplicate.
     */

    it("should accept first file and reject duplicate second file in batch", () => {
      // Simulate processFiles logic for two identical files
      const file1 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
      const file2 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
      const fileArray = [file1, file2];
      const existingFiles: File[] = []; // No existing files
      const newFiles: Array<{ file: File; validation: ReturnType<typeof checkDuplicate> }> = [];

      // Process first file
      const batchFiles1 = newFiles.map((nf) => nf.file); // Empty array
      const duplicateCheck1 = checkDuplicate(file1, existingFiles);
      const batchDuplicateCheck1 = checkDuplicate(file1, batchFiles1);
      const validation1 = duplicateCheck1.valid && batchDuplicateCheck1.valid
        ? { valid: true as const }
        : duplicateCheck1.valid ? batchDuplicateCheck1 : duplicateCheck1;

      newFiles.push({ file: file1, validation: validation1 });

      // Process second file (duplicate)
      const batchFiles2 = newFiles.map((nf) => nf.file); // Contains file1
      const duplicateCheck2 = checkDuplicate(file2, existingFiles);
      const batchDuplicateCheck2 = checkDuplicate(file2, batchFiles2);
      const validation2 = duplicateCheck2.valid && batchDuplicateCheck2.valid
        ? { valid: true as const }
        : duplicateCheck2.valid ? batchDuplicateCheck2 : duplicateCheck2;

      newFiles.push({ file: file2, validation: validation2 });

      // Verify: First file accepted, second file rejected
      expect(newFiles[0].validation.valid).toBe(true);
      expect(newFiles[1].validation.valid).toBe(false);
      expect(newFiles[1].validation.error).toContain("Duplicate file detected");
    });

    it("should accept first file when checking against empty newFiles array", () => {
      const file1 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
      const newFiles: File[] = []; // Empty - no files processed yet

      const batchFiles = newFiles; // Empty array
      const result = checkDuplicate(file1, batchFiles);

      // First file should be accepted (no duplicates in empty array)
      expect(result.valid).toBe(true);
    });

    it("should reject second file when checking against first file in newFiles", () => {
      const file1 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
      const file2 = new File(["content"], "test.mp3", { type: "audio/mpeg" });
      const newFiles: File[] = [file1]; // First file already processed

      const batchFiles = newFiles; // Contains file1
      const result = checkDuplicate(file2, batchFiles);

      // Second file should be rejected (duplicate of file1)
      expect(result.valid).toBe(false);
      expect(result.error).toContain("Duplicate file detected");
    });

    it("should handle three files where second and third are duplicates", () => {
      const file1 = new File(["content1"], "file1.mp3", { type: "audio/mpeg" });
      const file2 = new File(["content2"], "file2.mp3", { type: "audio/mpeg" });
      const file3 = new File(["content2"], "file2.mp3", { type: "audio/mpeg" }); // Duplicate of file2

      const fileArray = [file1, file2, file3];
      const existingFiles: File[] = [];
      const newFiles: Array<{ file: File; validation: ReturnType<typeof checkDuplicate> }> = [];

      // Process file1
      const batchFiles1 = newFiles.map((nf) => nf.file);
      const validation1 = checkDuplicate(file1, existingFiles).valid &&
                         checkDuplicate(file1, batchFiles1).valid
        ? { valid: true as const }
        : checkDuplicate(file1, batchFiles1);
      newFiles.push({ file: file1, validation: validation1 });

      // Process file2
      const batchFiles2 = newFiles.map((nf) => nf.file);
      const validation2 = checkDuplicate(file2, existingFiles).valid &&
                         checkDuplicate(file2, batchFiles2).valid
        ? { valid: true as const }
        : checkDuplicate(file2, batchFiles2);
      newFiles.push({ file: file2, validation: validation2 });

      // Process file3 (duplicate of file2)
      const batchFiles3 = newFiles.map((nf) => nf.file);
      const validation3 = checkDuplicate(file3, existingFiles).valid &&
                         checkDuplicate(file3, batchFiles3).valid
        ? { valid: true as const }
        : checkDuplicate(file3, batchFiles3);
      newFiles.push({ file: file3, validation: validation3 });

      // Verify: file1 and file2 accepted, file3 rejected
      expect(newFiles[0].validation.valid).toBe(true); // file1
      expect(newFiles[1].validation.valid).toBe(true); // file2
      expect(newFiles[2].validation.valid).toBe(false); // file3 (duplicate)
      expect(newFiles[2].validation.error).toContain("Duplicate file detected");
    });
  });
});
