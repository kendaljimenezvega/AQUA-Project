import { describe, it, expect } from "vitest";
import { checkDuplicate } from "../validators";

describe("checkDuplicate - FR2b", () => {
  it("should detect duplicate file by filename and size", () => {
    const file1 = new File(["content1"], "test.mp3", { type: "audio/mpeg" });
    const file2 = new File(["content1"], "test.mp3", { type: "audio/mpeg" });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(false);
    expect(result.error).toContain("Duplicate file detected");
    expect(result.error).toContain("test.mp3");
  });

  it("should not detect duplicate if filename differs", () => {
    const file1 = new File(["content1"], "test1.mp3", { type: "audio/mpeg" });
    const file2 = new File(["content1"], "test2.mp3", { type: "audio/mpeg" });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(true);
  });

  it("should not detect duplicate if size differs", () => {
    const file1 = new File(["content1"], "test.mp3", { type: "audio/mpeg" });
    const file2 = new File(["content1 longer"], "test.mp3", {
      type: "audio/mpeg",
    });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(true);
  });

  it("should detect duplicate if both filename and size match", () => {
    const file1 = new File(["same content"], "audio.mp3", {
      type: "audio/mpeg",
    });
    const file2 = new File(["same content"], "audio.mp3", {
      type: "audio/mpeg",
    });
    const existingFiles = [file1];

    const result = checkDuplicate(file2, existingFiles);

    expect(result.valid).toBe(false);
    expect(result.error).toContain("Duplicate file detected: audio.mp3");
    expect(result.error).toContain("same name and size already exists");
  });

  it("should return valid if no existing files", () => {
    const file = new File(["content"], "test.mp3", { type: "audio/mpeg" });
    const existingFiles: File[] = [];

    const result = checkDuplicate(file, existingFiles);

    expect(result.valid).toBe(true);
  });

  it("should detect duplicate in multiple existing files", () => {
    const file1 = new File(["content1"], "file1.mp3", { type: "audio/mpeg" });
    const file2 = new File(["content2"], "file2.mp3", { type: "audio/mpeg" });
    const file3 = new File(["content3"], "file3.mp3", { type: "audio/mpeg" });
    const duplicateFile = new File(["content2"], "file2.mp3", {
      type: "audio/mpeg",
    });
    const existingFiles = [file1, file2, file3];

    const result = checkDuplicate(duplicateFile, existingFiles);

    expect(result.valid).toBe(false);
    expect(result.error).toContain("Duplicate file detected: file2.mp3");
  });

  it("should not detect duplicate if file matches itself but not in existing files", () => {
    const file = new File(["content"], "test.mp3", { type: "audio/mpeg" });
    const otherFile = new File(["other"], "other.mp3", { type: "audio/mpeg" });
    const existingFiles = [otherFile];

    const result = checkDuplicate(file, existingFiles);

    expect(result.valid).toBe(true);
  });
});


