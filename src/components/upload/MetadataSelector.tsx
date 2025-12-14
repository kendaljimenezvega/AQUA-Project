/**
 * Backward compatibility wrapper for MetadataSelector
 * @deprecated Use @/features/upload/components/MetadataSelector instead
 * This file is kept for backward compatibility and re-exports from the new location.
 */

export { MetadataSelector } from "@/features/upload/components/MetadataSelector";

// Re-export types - MetadataSelector exports MetadataValues interface
export type {
  MetadataSelectorProps,
  MetadataValues,
} from "@/features/upload/components/MetadataSelector";
