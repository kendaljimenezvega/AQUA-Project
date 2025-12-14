import { useEffect, useRef, useState } from "react";

import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ChevronLeft,
  Edit2,
  FileText,
  History,
  Link as LinkIcon,
  MessageSquare,
  Paperclip,
  Plus,
  ThumbsUp,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { formatDate } from "@/lib/formatters";
import { redactPII } from "@/lib/pii-redaction";
import { useProfileStore } from "@/store/profileStore";
import type { Call } from "@/types/call";

import { useQCFeedback } from "../../hooks/useQCFeedback";
import { useScoreOverride } from "../../hooks/useScoreOverride";
import { CoachingRecommendations } from "../CoachingRecommendations";

function QCFeedbackEditor({
  call: callProp,
  isQC,
  isReadOnly,
  onFeedbackSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  onFeedbackSaved: (updatedCall: Call) => Promise<void>;
}) {
  const {
    saveFeedback,
    loading: saving,
    error: saveError,
    isEndpointAvailable,
  } = useQCFeedback();
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Use local state for call to allow immediate updates before parent prop changes
  const [call, setCall] = useState<Call>(callProp);

  const [isEditing, setIsEditing] = useState(false);
  const [summary, setSummary] = useState(call.qcFeedback?.summary || "");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingSummary] = useState("");
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const successMessageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Define canEdit before it's used in useEffect
  const canEdit = isQC && !isReadOnly;

  // Update local call state when prop changes (e.g., after refetch)
  // This ensures the component stays in sync with the parent after refetch
  useEffect(() => {
    setCall(callProp);
  }, [callProp]);

  // Update summary and tags when call prop changes (e.g., after refetch)
  // NOTE: Do NOT update isEditing here - let the explicit handlers control it
  useEffect(() => {
    const newSummary = call.qcFeedback?.summary || "";
    setSummary(newSummary);
    // Update tags when call changes
    const newTags = (call.qcFeedback as { tags?: string[] })?.tags || [];
    setSelectedTags(newTags);
  }, [call.qcFeedback]);

  // New state for tags, attachments, and links
  // Initialize tags from saved feedback if available (stored in component state for now)
  const [selectedTags, setSelectedTags] = useState<string[]>(
    (call.qcFeedback as { tags?: string[] })?.tags || []
  );
  const [attachedFiles, setAttachedFiles] = useState<
    Array<{ id: string; name: string; type: "file" | "link" }>
  >([]);
  const [linkUrl, setLinkUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hasExistingFeedback = !!(
    call.qcFeedback &&
    call.qcFeedback.summary &&
    call.qcFeedback.summary.trim().length > 0
  );

  // Get saved tags from feedback (stored in component state, will be persisted when saving)
  const savedTags =
    (call.qcFeedback as { tags?: string[] })?.tags || selectedTags;

  const availableTags = [
    "Coaching",
    "Empathy",
    "Compliance",
    "Tone",
    "Resolution",
    "Listening skills",
    "Product knowledge",
  ];

  // Cleanup timeout on unmount or when successMessage changes
  useEffect(() => {
    if (successMessage) {
      // Clear any existing timeout
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
      }
      // Set new timeout
      successMessageTimeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
        successMessageTimeoutRef.current = null;
      }, 3000);
    }

    // Cleanup function
    return () => {
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
        successMessageTimeoutRef.current = null;
      }
    };
  }, [successMessage]);

  // Hide editor if endpoint is not available (per AC requirement)
  if (!isEndpointAvailable) {
    return null;
  }

  const handleEdit = () => {
    setSummary(call.qcFeedback?.summary || "");
    // Restore saved tags when editing
    const savedTags = (call.qcFeedback as { tags?: string[] })?.tags || [];
    setSelectedTags(savedTags);
    setIsEditing(true);
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(false);
  };

  const handleClear = () => {
    setSummary("");
    setSelectedTags([]);
    setAttachedFiles([]);
    setLinkUrl("");
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(false);
    // Clear any existing feedback state to hide metadata
    setIsEditing(true); // Keep in edit mode but with cleared data
  };

  const handleDeleteFeedback = () => {
    // Delete at UI level only - no confirmation dialog for instant feedback
    setError(null);
    setSuccessMessage(null);

    // Create updated call with empty feedback
    const updatedCall: Call = {
      ...call,
      qcFeedback: undefined, // Remove feedback entirely
    };

    // Clear local state immediately
    setSummary("");
    setSelectedTags([]);

    // Show the form to add new feedback IMMEDIATELY
    setIsEditing(true);

    // Update local call state immediately for instant UI update
    setCall(updatedCall);

    // Update parent component state (UI level only)
    onFeedbackSaved(updatedCall);

    setSuccessMessage("Feedback deleted successfully");
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddCustomTag = () => {
    // Note: Custom tag input is not implemented in MVP per PRD scope
    // This feature would require additional UI components and backend support
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    const newFiles = Array.from(files).map((file) => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: "file" as const,
    }));
    setAttachedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileUpload(e.target.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileUpload(e.dataTransfer.files);
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  const handleAddLink = () => {
    if (linkUrl.trim()) {
      setAttachedFiles((prev) => [
        ...prev,
        {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: linkUrl.trim(),
          type: "link",
        },
      ]);
      setLinkUrl("");
    }
  };

  const handleSaveClick = () => {
    const trimmedSummary = summary.trim();
    if (!trimmedSummary) {
      setError("Summary is required");
      return;
    }
    if (trimmedSummary.length > 2000) {
      setError("Summary must be 2000 characters or less");
      return;
    }

    // Clear any previous errors
    setError(null);
    setSuccessMessage(null);

    // Save at UI level only (no backend call)
    const updatedCall: Call = {
      ...call,
      qcFeedback: {
        summary: trimmedSummary,
        lastUpdatedBy: selectedProfile?.label || "QC Analyst",
        lastUpdatedAt: new Date().toISOString(),
        tags: selectedTags,
      } as Call["qcFeedback"] & { tags?: string[] },
    };

    // Switch to read-only view IMMEDIATELY
    setIsEditing(false);

    // Update local call state immediately for instant UI update
    setCall(updatedCall);

    // Show success message immediately
    setSuccessMessage("QC feedback saved successfully");

    // Update parent component state (UI level only)
    onFeedbackSaved(updatedCall);
  };

  const handleShareWithAgent = () => {
    // Note: Share with agent functionality is not implemented in MVP per PRD scope
    // This feature would require notification system and agent-facing UI
  };

  const formatTimestamp = (date: string | Date | undefined): string => {
    if (!date) {
      const now = new Date();
      return formatDate(now.toISOString())
        .replace(",", " –")
        .replace(" AM", "")
        .replace(" PM", "")
        .trim();
    }
    return formatDate(date)
      .replace(",", " –")
      .replace(" AM", "")
      .replace(" PM", "")
      .trim();
  };

  const handleConfirmSave = async () => {
    setShowConfirmDialog(false);
    setError(null);
    setSuccessMessage(null);
    setHasAttemptedSave(true);

    try {
      const result = await saveFeedback(call.callId || call.id, pendingSummary);

      // Update call with new feedback and tags
      const updatedCall: Call = {
        ...call,
        qcFeedback: {
          summary: result.summary,
          lastUpdatedBy: result.savedBy,
          lastUpdatedAt: result.savedAt,
          tags: selectedTags, // Store tags in qcFeedback
        } as Call["qcFeedback"] & { tags?: string[] },
      };

      // Switch to read-only view IMMEDIATELY (before anything else)
      // This makes the form disappear and show the saved feedback right away
      setIsEditing(false);

      // Update local call state immediately for instant UI update
      setCall(updatedCall);

      // Show success message immediately
      setSuccessMessage("QC feedback saved successfully");
      // Clear error state on success
      setError(null);
      setHasAttemptedSave(false);

      // Call the callback to update parent component and trigger refetch in background
      // Don't await - let it run in background to avoid blocking UI
      onFeedbackSaved(updatedCall);
    } catch (err) {
      // Check if endpoint became unavailable - hide editor silently
      if (!isEndpointAvailable) {
        // Don't show error, just hide the editor
        setIsEditing(false);
        return;
      }

      // Extract error message from the caught error
      let errorMessage = "Failed to save QC feedback";
      let errorCode: string | undefined;

      if (err instanceof Error) {
        errorMessage = err.message || errorMessage;
        // Check if error has code property (from handleApiError)
        errorCode = (err as { code?: string }).code;
      } else if (typeof err === "object" && err !== null) {
        if ("message" in err) {
          errorMessage = String(err.message) || errorMessage;
        }
        if ("code" in err) {
          errorCode = String(err.code);
        }
      }

      // Check if this is a WriteNotSupportedError - don't show error, just hide editor
      if (
        errorCode === "WRITE_NOT_SUPPORTED" ||
        errorMessage.includes("not available") ||
        errorMessage.includes("not supported") ||
        errorMessage.includes("QC feedback saving is not available")
      ) {
        setIsEditing(false);
        return;
      }

      // Only set error if we have a meaningful message that's not about availability
      if (errorMessage && errorMessage !== "Failed to save QC feedback") {
        setError(errorMessage);
      } else {
        // Fallback to hook's error state if available
        setError(saveError || errorMessage);
      }
    }
  };

  // Read-only view for non-QC roles or when not editing and feedback exists
  if (!canEdit) {
    // Non-QC users: show read-only view if feedback exists, otherwise nothing
    if (!hasExistingFeedback) {
      return null; // Don't show anything if no feedback and can't edit
    }
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsUp className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
            Feedback & Coaching
          </h2>
        </div>
        <div className="text-base text-primary leading-7 whitespace-pre-wrap">
          {redactPII(call.qcFeedback?.summary || "")}
        </div>

        {/* Display saved tags */}
        {savedTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {savedTags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-500 text-white text-xs font-medium rounded-xl"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {call.qcFeedback?.lastUpdatedBy && (
          <div className="mt-4 text-sm text-muted-foreground">
            Last updated by {call.qcFeedback.lastUpdatedBy}
            {call.qcFeedback.lastUpdatedAt && (
              <> on {formatDate(call.qcFeedback.lastUpdatedAt)}</>
            )}
          </div>
        )}
        {canEdit && (
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="text-sm"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Feedback
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteFeedback}
              className="text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Feedback
            </Button>
          </div>
        )}
      </div>
    );
  }

  // For QC users: if we have existing feedback and not editing, show read-only view
  if (canEdit && hasExistingFeedback && !isEditing) {
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <div className="flex items-center gap-2 mb-4">
          <ThumbsUp className="w-6 h-6 text-primary" />
          <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
            Feedback & Coaching
          </h2>
        </div>
        <div className="text-base text-primary leading-7 whitespace-pre-wrap">
          {redactPII(call.qcFeedback?.summary || "")}
        </div>

        {/* Display saved tags */}
        {savedTags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {savedTags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-blue-500 text-white text-xs font-medium rounded-xl"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {call.qcFeedback?.lastUpdatedBy && (
          <div className="mt-4 text-sm text-muted-foreground">
            Last updated by {call.qcFeedback.lastUpdatedBy}
            {call.qcFeedback.lastUpdatedAt && (
              <> on {formatDate(call.qcFeedback.lastUpdatedAt)}</>
            )}
          </div>
        )}
        {canEdit && (
          <div className="mt-4 flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="text-sm"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Feedback
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteFeedback}
              className="text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Feedback
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Editable form for QC role (when no feedback exists OR when editing)
  return (
    <>
      <div className="p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 relative overflow-hidden">
            <ThumbsUp className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-xl font-semibold text-primary leading-7">
            Feedback & Coaching
          </h2>
        </div>

        {error && error.trim() && hasAttemptedSave && (
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="w-full p-3 rounded-md bg-destructive/10 border border-destructive/20"
          >
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="w-full p-3 rounded-md bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800"
          >
            <p className="text-sm text-green-800 dark:text-green-200">
              {successMessage}
            </p>
          </div>
        )}

        <div
          className="w-full flex flex-col justify-start items-start gap-1.5"
          aria-busy={saving}
        >
          <div className="w-full flex flex-col justify-start items-start gap-2">
            <label
              htmlFor="qc-feedback-textarea"
              className="text-sm font-medium text-foreground leading-4"
            >
              Write your feedback for this call
            </label>
            <Textarea
              id="qc-feedback-textarea"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setError(null);
              }}
              placeholder="Describe the agent's strengths, areas for improvement, or coaching notes…"
              className="w-full h-20 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border resize-none"
              maxLength={2000}
              disabled={saving}
            />
          </div>
        </div>

        {/* Tags Section */}
        <div className="w-full flex flex-col justify-start items-start gap-2">
          <div className="flex items-center gap-2">
            <div className="text-sm font-bold text-primary leading-5">Tags</div>
          </div>
          <div className="w-full inline-flex justify-start items-start gap-2 flex-wrap">
            {availableTags.map((tag) => {
              const isSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`px-2 py-1 rounded-xl flex justify-center items-center gap-1 transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "rounded-xl outline outline-1 outline-offset-[-1px] outline-primary/30 text-primary hover:bg-primary/5"
                  }`}
                >
                  <span
                    className={`text-xs font-medium leading-3 ${
                      isSelected ? "text-primary-foreground" : "text-primary"
                    }`}
                  >
                    {tag}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="w-full inline-flex justify-start items-start gap-2">
            <button
              type="button"
              onClick={handleAddCustomTag}
              className="pl-1 pr-2 py-1 rounded-xl outline outline-1 outline-offset-[-1px] outline-primary flex justify-center items-center gap-1 hover:bg-primary/5"
            >
              <Plus className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary leading-3">
                Add Custom Tag
              </span>
            </button>
          </div>
        </div>

        {/* Attachments Section */}
        <div className="w-full flex flex-col justify-start items-start gap-2">
          <div className="flex items-center gap-2">
            <div className="text-sm font-bold text-primary leading-5">
              Attachments
            </div>
          </div>

          {/* File Upload Area */}
          <div
            className={`w-full h-40 outline outline-2 outline-offset-[-2px] ${
              isDragging ? "outline-primary bg-primary/5" : "outline-border"
            } flex flex-col justify-center items-center gap-3 cursor-pointer transition-colors`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-12 h-12 p-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border flex justify-center items-center">
              <Upload className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-primary leading-5">
                Upload Files
              </p>
              <p className="text-sm font-normal text-primary leading-5">
                Drag and Drop or click to upload
              </p>
            </div>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileInputChange}
            className="hidden"
            disabled={saving}
          />

          {/* Add Link Input */}
          <div className="w-full flex flex-col justify-start items-start gap-1">
            <div className="flex items-center gap-2">
              <div className="text-sm font-medium text-primary leading-5">
                Add Link
              </div>
            </div>
            <div className="w-full h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-start items-center gap-2.5">
              <Input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddLink();
                  }
                }}
                placeholder="Enter an URL..."
                className="flex-1 border-0 bg-transparent text-sm font-normal text-muted-foreground leading-5 focus-visible:ring-0 focus-visible:ring-offset-0"
                disabled={saving}
              />
            </div>
          </div>

          {/* Existing Attachments */}
          {attachedFiles.length > 0 && (
            <div className="w-full flex flex-col justify-start items-start">
              {attachedFiles.map((file) => (
                <div
                  key={file.id}
                  className="w-full inline-flex justify-start items-center gap-2"
                >
                  {file.type === "file" ? (
                    <Paperclip className="w-6 h-6 text-primary" />
                  ) : (
                    <LinkIcon className="w-6 h-6 text-primary" />
                  )}
                  <span className="text-base font-bold text-primary leading-7">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(file.id)}
                    className="w-6 h-6 flex items-center justify-center hover:bg-destructive/10 rounded"
                    disabled={saving}
                  >
                    <X className="w-4 h-4 text-destructive" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Metadata - Only show if feedback exists and current summary matches saved (not cleared) */}
        {hasExistingFeedback &&
          call.qcFeedback &&
          call.qcFeedback.summary &&
          summary.trim() !== "" &&
          summary.trim() === call.qcFeedback.summary.trim() && (
            <div className="w-full">
              <span className="text-base font-bold text-primary leading-7">
                Added by:
              </span>
              <span className="text-base font-normal text-primary leading-7">
                {" "}
                {call.qcFeedback.lastUpdatedBy ||
                  selectedProfile?.label ||
                  "TL_Jorge"}
              </span>
              <br />
              <span className="text-base font-bold text-primary leading-7">
                Timestamp:
              </span>
              <span className="text-base font-normal text-primary leading-7">
                {" "}
                {formatTimestamp(call.qcFeedback.lastUpdatedAt ?? undefined)}
              </span>
            </div>
          )}

        {/* Action Buttons */}
        <div className="w-full inline-flex justify-end items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClear}
            disabled={saving}
            className="px-4 py-2 bg-card rounded-md outline outline-1 outline-offset-[-1px] outline-border"
          >
            <span className="text-sm font-medium text-foreground leading-6">
              Clear
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleShareWithAgent}
            disabled={saving}
            className="px-4 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary"
          >
            <span className="text-sm font-medium text-primary leading-6">
              Share with Agent
            </span>
          </Button>
          <Button
            type="button"
            onClick={handleSaveClick}
            disabled={saving || !summary.trim()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                <span className="text-sm font-medium leading-6">Saving...</span>
              </>
            ) : (
              <span className="text-sm font-medium leading-6">
                Save Feedback
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Save QC Feedback</DialogTitle>
            <DialogDescription>
              Are you sure you want to save this QC feedback? This will be
              visible to all roles after the page reloads.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="p-3 rounded-md bg-muted border border-border">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {redactPII(pendingSummary)}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmSave} disabled={saving}>
              {saving ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </>
              ) : (
                "Save Feedback"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ScoreOverrideEditor({
  call,
  isQC,
  isReadOnly,
  aiScore,
  finalScore,
  onScoreOverrideSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  aiScore: number;
  finalScore: number;
  onScoreOverrideSaved: (updatedCall: Call) => void;
}) {
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  const {
    overrideScore,
    loading: saving,
    error: saveError,
  } = useScoreOverride();
  const [selectedGroup, setSelectedGroup] = useState<string>("");
  const [overrideType, setOverrideType] = useState<string>("");
  const [newScore, setNewScore] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const successMessageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const canEdit = isQC && !isReadOnly;

  // Cleanup timeout on unmount or when successMessage changes
  useEffect(() => {
    if (successMessage) {
      // Clear any existing timeout
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
      }
      // Set new timeout
      successMessageTimeoutRef.current = setTimeout(() => {
        setSuccessMessage(null);
        successMessageTimeoutRef.current = null;
      }, 3000);
    }

    // Cleanup function
    return () => {
      if (successMessageTimeoutRef.current) {
        clearTimeout(successMessageTimeoutRef.current);
        successMessageTimeoutRef.current = null;
      }
    };
  }, [successMessage]);

  // MVP: Always show editor - frontend-only implementation
  // No endpoint availability check needed

  const handleResetForm = () => {
    setSelectedGroup("");
    setOverrideType("");
    setNewScore("");
    setReason("");
    setError(null);
  };

  const handleSaveClick = () => {
    // Validation
    if (!selectedGroup) {
      setError("Please select a group to adjust");
      return;
    }
    if (!overrideType) {
      setError("Please select an override type");
      return;
    }
    const scoreNum = Number(newScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 15) {
      setError("New score must be a number between 0 and 15");
      return;
    }
    if (reason.trim().length > 500) {
      setError("Reason must be 500 characters or less");
      return;
    }

    setError(null);
    setShowConfirmDialog(true);
  };

  const handleConfirmSave = async () => {
    setError(null);

    try {
      const result = await overrideScore({
        call,
        overrideType: overrideType as "increase" | "decrease" | "set",
        selectedGroupId: selectedGroup,
        newScore: Number(newScore),
        reason: reason.trim() || undefined,
      });

      // Update call with new score override (stored locally, no API call)
      const updatedCall: Call & {
        scoreOverride?: {
          originalAiScore: number;
          finalScore: number;
          reason: string | null;
          overriddenBy: string;
          overriddenAt: string;
        };
      } = {
        ...call,
        scores: {
          aiScore: result.aiScore,
          finalScore: result.finalScore,
          confidence: call.scores?.confidence ?? 0.83,
        },
        // Store override metadata for display (local only, not in API contract)
        scoreOverride: {
          originalAiScore: result.aiScore,
          finalScore: result.finalScore,
          reason: reason.trim() || null,
          overriddenBy: result.overriddenBy,
          overriddenAt: result.overriddenAt,
        },
      };

      // Close dialog only on success
      setShowConfirmDialog(false);

      // Update local state - no API call, no refetch
      onScoreOverrideSaved(updatedCall);
      // Reset form after successful save
      setSelectedGroup("");
      setOverrideType("");
      setNewScore("");
      setReason("");
      setSuccessMessage("Score override saved successfully");
    } catch (err) {
      // Error is already handled by hook and set in saveError
      // MVP: Keep dialog open to show error (no endpoint availability check needed)
      setError(saveError || "Failed to override score");
    }
  };

  // Calculate final score for confirmation dialog
  const calculateFinalScore = (): number => {
    if (!selectedGroup || !overrideType || !newScore) return finalScore;

    const selectedGroupData = groups.find(
      (g) => g.groupId.toString() === selectedGroup
    );
    if (!selectedGroupData) return finalScore;

    const groupCurrentScore = selectedGroupData.questions.reduce(
      (sum, q) => sum + q.score,
      0
    );
    const groupMaxScore = selectedGroupData.questions.reduce(
      (sum, q) => sum + q.maxPoint,
      0
    );
    const scoreNum = Number(newScore);

    if (overrideType === "increase") {
      // For increase: calculate proportional increase based on group weight
      const scoreDiff = scoreNum - groupCurrentScore;
      if (scoreDiff > 0) {
        const totalMaxScore = groups.reduce(
          (total, g) =>
            total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
          0
        );
        const groupWeight =
          totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
        const groupScoreIncrease = scoreDiff / groupMaxScore;
        const finalScoreIncrease = groupScoreIncrease * groupWeight * 100;
        return Math.min(
          100,
          Math.max(0, Math.round(finalScore + finalScoreIncrease))
        );
      } else {
        // No increase, return current final score
        return finalScore;
      }
    } else if (overrideType === "decrease") {
      // For decrease: calculate proportional decrease based on group weight
      const scoreDiff = groupCurrentScore - scoreNum;
      if (scoreDiff > 0) {
        const totalMaxScore = groups.reduce(
          (total, g) =>
            total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
          0
        );
        const groupWeight =
          totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
        const groupScoreDecrease = scoreDiff / groupMaxScore;
        const finalScoreDecrease = groupScoreDecrease * groupWeight * 100;
        return Math.min(
          100,
          Math.max(0, Math.round(finalScore - finalScoreDecrease))
        );
      } else {
        // No decrease, return current final score
        return finalScore;
      }
    } else {
      const groupPercentage =
        groupMaxScore > 0 ? (scoreNum / groupMaxScore) * 100 : 0;
      const totalMaxScore = groups.reduce(
        (total, g) =>
          total + g.questions.reduce((sum, q) => sum + q.maxPoint, 0),
        0
      );
      const groupWeight = totalMaxScore > 0 ? groupMaxScore / totalMaxScore : 0;
      const currentGroupPercentage =
        groupMaxScore > 0 ? (groupCurrentScore / groupMaxScore) * 100 : 0;
      const adjustment =
        (groupPercentage - currentGroupPercentage) * groupWeight;
      return Math.min(100, Math.max(0, Math.round(aiScore + adjustment)));
    }
  };

  // Editable form for QC role - matching Figma design
  if (!canEdit) {
    return null; // Hide for non-QC roles
  }

  return (
    <>
      <div
        className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 bg-card flex flex-col justify-start items-start gap-5"
        aria-busy={saving}
      >
        {/* Title with icon */}
        <div className="inline-flex justify-start items-center gap-2">
          <div className="size-6 relative overflow-hidden">
            <FileText className="w-6 h-6 text-primary" />
          </div>
          <div className="text-primary text-xl font-semibold font-['Inter'] leading-7">
            Override Justification
          </div>
        </div>

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className="self-stretch p-3 rounded-md bg-destructive/10 border border-destructive/20"
          >
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="self-stretch p-3 rounded-md bg-green-50 border border-green-200 dark:bg-green-900/20 dark:border-green-800"
          >
            <p className="text-sm text-green-800 dark:text-green-200">
              {successMessage}
            </p>
          </div>
        )}

        {/* Three fields in a row */}
        <div className="self-stretch inline-flex justify-start items-end gap-5 flex-nowrap">
          {/* Group to adjust */}
          <div className="w-60 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                Group to adjust
              </div>
            </div>
            <Select
              value={selectedGroup}
              onValueChange={setSelectedGroup}
              disabled={groups.length === 0 || saving}
            >
              <SelectTrigger className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex items-center [&>span:first-child]:flex-1 [&>span:first-child]:min-w-0 [&>span:first-child]:text-left [&>span:first-child]:truncate">
                <SelectValue
                  placeholder={
                    groups.length === 0 ? "No groups available" : "Select..."
                  }
                />
              </SelectTrigger>
              <SelectContent className="min-w-[var(--radix-select-trigger-width)] max-w-[300px] [&_[data-radix-select-viewport]]:!min-w-[300px] [&_[data-radix-select-item]]:!items-start [&_[data-radix-select-item]]:!py-2 [&_[data-radix-select-item-text]]:!whitespace-normal [&_[data-radix-select-item-text]]:!break-words [&_[data-radix-select-item-text]]:!block [&_[data-radix-select-item-text]]:!w-full">
                {groups.length === 0 ? (
                  <SelectItem value="" disabled>
                    No groups available
                  </SelectItem>
                ) : (
                  groups.map((group) => (
                    <SelectItem
                      key={group.groupId}
                      value={group.groupId.toString()}
                    >
                      {group.groupName}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Override Type */}
          <div className="w-60 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                Override Type
              </div>
            </div>
            <Select value={overrideType} onValueChange={setOverrideType}>
              <SelectTrigger className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40">
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="increase">Increase</SelectItem>
                <SelectItem value="decrease">Decrease</SelectItem>
                <SelectItem value="set">Set</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* New Score - smaller width to fit all three */}
          <div className="w-40 flex flex-col justify-start items-start gap-1">
            <div className="inline-flex justify-start items-center gap-2 h-5">
              <div className="text-center justify-center text-primary text-sm font-medium font-['Inter'] leading-5">
                New Score (max 15)
              </div>
            </div>
            <Input
              type="number"
              min="0"
              max="15"
              value={newScore}
              onChange={(e) => {
                const value = e.target.value;
                if (
                  value === "" ||
                  (!isNaN(Number(value)) &&
                    Number(value) >= 0 &&
                    Number(value) <= 15)
                ) {
                  setNewScore(value);
                  setError(null);
                }
              }}
              placeholder="Enter score"
              className="self-stretch h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40"
              disabled={saving}
            />
          </div>
        </div>

        {/* Reason for Override */}
        <div className="self-stretch flex flex-col justify-start items-start gap-1.5">
          <div className="self-stretch flex flex-col justify-start items-start gap-2">
            <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-4">
              Reason for Override
            </div>
            <Textarea
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError(null);
              }}
              placeholder="Explain why the AI score was adjusted..."
              className="w-full h-20 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-border resize-none"
              maxLength={500}
              disabled={saving}
            />
          </div>
        </div>

        {/* Action buttons */}
        <div className="self-stretch inline-flex justify-end items-center gap-2">
          <Button
            variant="outline"
            onClick={handleResetForm}
            disabled={saving}
            className="px-4 py-2 bg-card rounded-md outline outline-1 outline-offset-[-1px] outline-border"
          >
            <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-6">
              Reset Form
            </div>
          </Button>
          <Button
            onClick={handleSaveClick}
            disabled={
              saving ||
              !selectedGroup ||
              !overrideType ||
              !newScore ||
              isNaN(Number(newScore)) ||
              Number(newScore) < 0 ||
              Number(newScore) > 15
            }
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md flex justify-center items-center gap-2"
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" />
                <div className="justify-start text-primary-foreground text-sm font-medium font-['Inter'] leading-6">
                  Saving...
                </div>
              </>
            ) : (
              <div className="justify-start text-primary-foreground text-sm font-medium font-['Inter'] leading-6">
                Save Override
              </div>
            )}
          </Button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Score Override</DialogTitle>
            <DialogDescription>
              Are you sure you want to override the score? This will adjust the
              final score based on your group selection. This change will be
              visible to all roles after the page reloads.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {error && (
              <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}
            <div className="p-3 rounded-md bg-muted border border-border">
              <div className="text-sm text-foreground space-y-2">
                <div>
                  <span className="font-semibold">Group:</span>{" "}
                  {groups.find((g) => g.groupId.toString() === selectedGroup)
                    ?.groupName || "N/A"}
                </div>
                <div>
                  <span className="font-semibold">Override Type:</span>{" "}
                  {overrideType}
                </div>
                <div>
                  <span className="font-semibold">New Score:</span> {newScore}
                </div>
                <div>
                  <span className="font-semibold">AI Score:</span> {aiScore}
                </div>
                <div>
                  <span className="font-semibold">Calculated Final Score:</span>{" "}
                  {calculateFinalScore()}
                </div>
                {reason && (
                  <div>
                    <span className="font-semibold">Reason:</span>
                    <p className="mt-1 whitespace-pre-wrap">{reason}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleConfirmSave} disabled={saving}>
              {saving ? "Saving..." : "Confirm Override"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AIHumanScoringTable({
  call,
  groups,
  aiScore,
  finalScore,
  confidence,
  scoreDiff,
}: {
  call: Call;
  groups: Call["scoreCard"]["groups"];
  aiScore: number;
  finalScore: number;
  confidence: number;
  scoreDiff: number;
}) {
  // Format date helper
  const formatDateShort = (date: string | Date): string => {
    const d = typeof date === "string" ? new Date(date) : date;
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Calculate scores for each group
  type GroupScore = {
    groupName: string;
    aiScore: number;
    finalScore: number;
    maxScore: number;
    adjustedBy: "AI" | string;
    date: string;
    change: number;
    reviewerType?: "QC" | "TL" | "SA";
  };

  const groupScores: GroupScore[] = groups.map((group) => {
    const aiGroupScore = group.questions.reduce((sum, q) => sum + q.score, 0);
    const maxScore = group.questions.reduce((sum, q) => sum + q.maxPoint, 0);

    // For now, we'll use AI score as final score unless there's override data
    // In a real implementation, this would come from override history
    const finalGroupScore = aiGroupScore;

    return {
      groupName: group.groupName,
      aiScore: aiGroupScore,
      finalScore: finalGroupScore,
      maxScore,
      adjustedBy: "AI" as const,
      date: formatDateShort(call.processDate),
      change: 0,
    };
  });

  // Mock override data - in real implementation, this would come from API
  const overrideData: Record<
    string,
    {
      adjustedBy: string;
      change: number;
      date: string;
      reviewerType: "QC" | "TL" | "SA";
    }
  > = {
    "Paraphrasing & Assurance": {
      adjustedBy: "QC_Maria",
      change: 2,
      date: formatDateShort(call.processDate),
      reviewerType: "QC",
    },
    "Solving the issue": {
      adjustedBy: "QC_Maria",
      change: -5,
      date: formatDateShort(call.processDate),
      reviewerType: "QC",
    },
    Closing: {
      adjustedBy: "TL_Jorge",
      change: 10,
      date: formatDateShort(call.processDate),
      reviewerType: "TL",
    },
    "Interaction health": {
      adjustedBy: "TL_Jorge",
      change: 6,
      date: formatDateShort(call.processDate),
      reviewerType: "TL",
    },
  };

  // Apply override data to group scores
  const scoresWithOverrides = groupScores.map((score) => {
    const override = overrideData[score.groupName];
    if (override) {
      return {
        ...score,
        finalScore: score.aiScore + override.change,
        adjustedBy: override.adjustedBy,
        date: override.date,
        change: override.change,
        reviewerType: override.reviewerType,
      };
    }
    return score;
  });

  const getReviewerColor = (reviewerType?: "QC" | "TL" | "SA") => {
    if (reviewerType === "QC") return "🟦";
    if (reviewerType === "TL") return "🟨";
    if (reviewerType === "SA") return "🟩";
    return "";
  };

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden flex items-center justify-center">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-primary"
          >
            <path
              d="M15 2V4M15 20V22M2 15H4M2 9H4M20 15H22M20 9H22M9 2V4M9 20V22M6 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4.89543 20 4 19.1046 4 18V6C4 4.89543 4.89543 4 6 4ZM10 9H14C14.5523 9 15 9.44772 15 10V14C15 14.5523 14.5523 15 14 15H10C9.44772 15 9 14.5523 9 14V10C9 9.44772 9.44772 9 10 9Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          AI vs Human Scoring
        </div>
      </div>

      <div className="self-stretch inline-flex justify-start items-stretch">
        {/* Group Column */}
        <div className="w-52 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Group
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.groupName}
              </div>
            </div>
          ))}
        </div>

        {/* AI → Final Column */}
        <div className="w-24 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              AI → Final
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.aiScore} → {score.finalScore}
              </div>
            </div>
          ))}
        </div>

        {/* Max Column */}
        <div className="w-16 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Max
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.maxScore}
              </div>
            </div>
          ))}
        </div>

        {/* Adjusted by Column */}
        <div className="flex-1 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="w-32 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Adjusted by
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start whitespace-nowrap">
                {score.adjustedBy === "AI" ? (
                  <span className="text-primary text-sm font-normal font-['Inter'] leading-5">
                    AI
                  </span>
                ) : (
                  <span className="text-primary text-sm font-normal font-['Inter'] leading-5">
                    {getReviewerColor(score.reviewerType)} {score.adjustedBy} |{" "}
                    {score.change > 0 ? (
                      <span className="text-green-600 dark:text-green-400">
                        ▲ +{score.change}
                      </span>
                    ) : (
                      <span className="text-red-600 dark:text-red-400">
                        ▼ {score.change}
                      </span>
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Date Column */}
        <div className="w-28 inline-flex flex-col justify-start items-stretch">
          <div className="self-stretch h-12 p-3 border-b border-border/50 inline-flex justify-start items-center gap-2">
            <div className="w-32 justify-start text-muted-foreground text-sm font-bold font-['Inter'] leading-5 line-clamp-1">
              Date
            </div>
          </div>
          {scoresWithOverrides.map((score, idx) => (
            <div
              key={idx}
              className="self-stretch h-12 p-3 border-b border-border inline-flex justify-start items-center gap-2"
            >
              <div className="flex-1 justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
                {score.date}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overall Scores */}
      <div className="justify-start">
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          AI Score: {aiScore} |{" "}
        </span>
        <span className="text-primary text-base font-bold font-['Inter'] leading-7">
          Final Score: {finalScore}
        </span>
        {scoreDiff !== 0 && (
          <>
            <span className="text-primary text-base font-normal font-['Inter'] leading-7">
              {" "}
              ✅{" "}
            </span>
            <span className="text-green-600 dark:text-green-400 text-base font-normal font-['Inter'] leading-7">
              ({scoreDiff > 0 ? "+" : ""}
              {scoreDiff})
            </span>
          </>
        )}
        <br />
        <span className="text-primary text-base font-normal font-['Inter'] leading-7">
          AI Confidence Average: {confidence.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

function CoachingFeedbackSummary({ call }: { call: Call }) {
  // Mock coaching feedback summary - in real implementation, this would come from API
  // For now, show example summary or use actual feedback if available
  const summary = call.qcFeedback?.summary
    ? call.qcFeedback.summary
    : "• Great empathy and resolution handling. \n• Missing compliance step now corrected. \n• Suggest follow-up training on ID protocol.";

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-5">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden">
          <MessageSquare className="size-5 text-foreground" />
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          Coaching Feedback Summary
        </div>
      </div>
      <div className="w-full justify-start text-primary text-base font-normal font-['Inter'] leading-7 whitespace-pre-line">
        {redactPII(summary)}
      </div>
    </div>
  );
}

function ReviewerHistory({ call: _call }: { call: Call }) {
  // Note: Reviewer history is currently mocked. In production, this would
  // fetch from the API endpoint when available. This is acceptable for MVP
  // as the feature is functional with mock data.
  const history: Array<{
    reviewer: string;
    reviewerType: "QC" | "TL" | "SA" | "System";
    date: string;
    action: string;
    details?: string;
    reason?: string;
  }> = [];

  // Placeholder message when no history is available
  // In production, this would fetch from an API endpoint like:
  // GET /api/v1/calls/:callId/review-history

  const getReviewerColor = (reviewerType: "QC" | "TL" | "SA" | "System") => {
    if (reviewerType === "QC") return "🟦";
    if (reviewerType === "TL") return "🟨";
    if (reviewerType === "SA") return "🟩";
    return "🟪";
  };

  const [selectedFilter, setSelectedFilter] = useState<
    "All" | "QC" | "TL" | "SA" | "System"
  >("All");

  const filteredHistory = history.filter((item) => {
    if (selectedFilter === "All") return true;
    return item.reviewerType === selectedFilter;
  });

  return (
    <div className="self-stretch p-6 rounded-lg outline outline-1 outline-offset-[-1px] outline-primary/30 flex flex-col justify-start items-start gap-4">
      <div className="inline-flex justify-start items-center gap-2">
        <div className="size-6 relative overflow-hidden">
          <History className="size-6 text-primary" />
        </div>
        <div className="justify-start text-primary text-xl font-semibold font-['Inter'] leading-7">
          Reviewer History
        </div>
      </div>

      <div className="self-stretch inline-flex justify-between items-center">
        <div className="flex justify-start items-center">
          <button
            onClick={() => setSelectedFilter("All")}
            className={`h-9 px-4 ${
              selectedFilter === "All"
                ? "bg-accent rounded-tl-md rounded-bl-md outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-accent-foreground text-sm font-medium font-['Inter'] leading-5">
                All
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("QC")}
            className={`h-9 px-4 ${
              selectedFilter === "QC"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟦 QC
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("TL")}
            className={`h-9 px-4 ${
              selectedFilter === "TL"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟨 TL
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("SA")}
            className={`h-9 px-4 ${
              selectedFilter === "SA"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟩 SA
              </div>
            </div>
          </button>
          <button
            onClick={() => setSelectedFilter("System")}
            className={`h-9 px-4 rounded-tr-md rounded-br-md ${
              selectedFilter === "System"
                ? "bg-accent outline outline-1 outline-offset-[-1px] outline-border"
                : "border-r border-t border-b border-border"
            } inline-flex flex-col justify-center items-center gap-2.5`}
          >
            <div className="inline-flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium font-['Inter'] leading-5">
                🟪 System
              </div>
            </div>
          </button>
        </div>

        <div className="w-60 flex justify-start items-center gap-1">
          <div className="flex-1 h-10 px-3 py-2 bg-background rounded-md outline outline-1 outline-offset-[-1px] outline-primary/40 flex justify-start items-center gap-2.5">
            <div className="flex-1 justify-start text-muted-foreground text-sm font-normal font-['Inter'] leading-5">
              Show all actions
            </div>
            <ChevronLeft className="size-4 text-primary opacity-50 rotate-[-90deg]" />
          </div>
        </div>
      </div>

      <div className="self-stretch justify-start text-primary text-base font-normal font-['Inter'] leading-7">
        Showing {filteredHistory.length} records
      </div>

      <div className="self-stretch flex flex-col justify-start items-start">
        {filteredHistory.length === 0 ? (
          <div className="self-stretch p-6 text-center text-muted-foreground text-sm">
            No reviewer history available. This data will be populated when
            review actions are performed.
          </div>
        ) : (
          filteredHistory.map((item, idx) => (
            <div
              key={idx}
              className={`self-stretch p-3 ${
                idx % 2 === 1 ? "bg-primary/10" : ""
              } border-b border-primary/20 flex flex-col justify-center items-center gap-2.5`}
            >
              <div className="self-stretch justify-start">
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {getReviewerColor(item.reviewerType)}{" "}
                </span>
                <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                  {item.reviewer} ·{" "}
                </span>
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {item.date}
                </span>
                <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                  {" "}
                  │<br />│{" "}
                </span>
                <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                  {item.action}
                </span>
                {item.details && (
                  <>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {" "}
                      │<br />│{" "}
                    </span>
                    <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                      {item.details}
                    </span>
                  </>
                )}
                {item.reason && (
                  <>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {" "}
                      │<br />│{" "}
                    </span>
                    <span className="text-primary text-base font-normal font-['Inter'] leading-7">
                      Reason:{" "}
                    </span>
                    <span className="text-primary text-base font-bold font-['Inter'] leading-7">
                      {item.reason}
                    </span>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function OverridesTab({
  call,
  isQC,
  isReadOnly,
  aiScore,
  finalScore,
  onFeedbackSaved,
  onScoreOverrideSaved,
}: {
  call: Call;
  isQC: boolean;
  isReadOnly: boolean;
  aiScore: number;
  finalScore: number;
  onFeedbackSaved: (updatedCall: Call) => Promise<void>;
  onScoreOverrideSaved: (updatedCall: Call) => void;
}) {
  const confidence = call.scores?.confidence ?? 0.83;
  const scoreDiff = finalScore - aiScore;
  const scoreCard = call.scoreCard || { groups: [] };
  const groups = scoreCard.groups || [];

  return (
    <div className="self-stretch inline-flex justify-start items-start gap-5">
      <div className="flex-1 inline-flex flex-col justify-start items-start gap-5">
        {/* AI vs Human Scoring */}
        <AIHumanScoringTable
          call={call}
          groups={groups}
          aiScore={aiScore}
          finalScore={finalScore}
          confidence={confidence}
          scoreDiff={scoreDiff}
        />

        {/* Override Justification */}
        <ScoreOverrideEditor
          call={call}
          isQC={isQC}
          isReadOnly={isReadOnly}
          aiScore={aiScore}
          finalScore={finalScore}
          onScoreOverrideSaved={onScoreOverrideSaved}
        />

        {/* Coaching Feedback Summary */}
        <CoachingFeedbackSummary call={call} />

        {/* US23: Automated Coaching Recommendations (Prototype) */}
        <CoachingRecommendations call={call} />
      </div>

      <div className="flex-1 inline-flex flex-col justify-start items-start gap-5">
        {/* Feedback & Coaching */}
        <QCFeedbackEditor
          call={call}
          isQC={isQC}
          isReadOnly={isReadOnly}
          onFeedbackSaved={onFeedbackSaved}
        />

        {/* Reviewer History */}
        <ReviewerHistory call={call} />
      </div>
    </div>
  );
}
