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
});
