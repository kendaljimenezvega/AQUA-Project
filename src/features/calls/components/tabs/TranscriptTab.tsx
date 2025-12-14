import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Download,
  Edit2,
  FileJson,
  Play,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { redactPII } from "@/lib/pii-redaction";
import { useProfileStore } from "@/store/profileStore";
import type { Call } from "@/types/call";

import { SimulatedPlayback } from "../SimulatedPlayback";

export function TranscriptTab({
  call,
  isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  const [transcriptTab, setTranscriptTab] = useState<"diarized" | "raw">(
    "diarized"
  );
  const [showPlayback, setShowPlayback] = useState(false);
  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(
    null
  );

  // Reset active segment when hiding playback or switching tabs
  useEffect(() => {
    if (!showPlayback || transcriptTab !== "diarized") {
      setActiveSegmentIndex(null);
    }
  }, [showPlayback, transcriptTab]);

  const transcription = call.transcription || {
    transcriptionText: "",
    diarization: [],
  };
  const diarization = transcription.diarization || [];
  const rawText = transcription.transcriptionText || "";

  // Map sentiment from API format to display format (lowercase for local SentimentIcon)
  const getSentimentType = (
    sentiment: string
  ): "happy" | "sad" | "calm" | "grateful" | "upset" => {
    const normalized = sentiment.toLowerCase();
    if (normalized === "positive" || normalized === "happy") return "happy";
    if (normalized === "negative" || normalized === "sad") return "sad";
    if (normalized === "neutral" || normalized === "calm") return "calm";
    if (normalized === "upset") return "upset";
    if (normalized === "grateful") return "grateful";
    return "calm"; // default
  };

  // Map sentiment to display label (capitalized)
  const getSentimentLabel = (sentiment: string): string => {
    const normalized = sentiment.toLowerCase();
    if (normalized === "positive" || normalized === "happy") return "Happy";
    if (normalized === "negative" || normalized === "sad") return "Sad";
    if (normalized === "neutral" || normalized === "calm") return "Calm";
    if (normalized === "upset") return "Upset";
    if (normalized === "grateful") return "Grateful";
    return "Calm"; // default
  };

  const handleDownloadJson = () => {
    if (diarization.length === 0) {
      return;
    }

    // Prepare JSON data with metadata
    const jsonData = {
      callId: call.callId || call.id,
      agentName: call.agentName,
      exportDate: new Date().toISOString(),
      diarization: diarization.map((turn) => ({
        turnIndex: turn.turnIndex,
        speaker: turn.speaker,
        text: turn.text,
        sentiment: turn.sentiment,
      })),
    };

    // Create blob and download
    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diarization_${call.callId || call.id}_${
      new Date().toISOString().split("T")[0]
    }.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    if (diarization.length === 0) {
      return;
    }

    // CSV header
    const headers = ["Turn Index", "Speaker", "Text", "Sentiment"];

    // CSV rows - escape text that contains commas, quotes, or newlines
    const escapeCsvField = (field: string | number): string => {
      const str = String(field);
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvRows = [
      headers.join(","),
      ...diarization.map((turn) =>
        [
          escapeCsvField(turn.turnIndex ?? ""),
          escapeCsvField(turn.speaker),
          escapeCsvField(turn.text),
          escapeCsvField(turn.sentiment || "Neutral"),
        ].join(",")
      ),
    ];

    const csvString = csvRows.join("\n");

    // Create blob and download
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `diarization_${call.callId || call.id}_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full">
      {/* Left Column */}
      <div className="flex flex-col gap-5 w-full">
        <div className="p-6 rounded-lg border border-primary/30 bg-card flex flex-col gap-4 w-full">
          {/* Tabs */}
          <div
            role="tablist"
            aria-label="Transcript view options"
            className="p-[5px] bg-muted rounded-md inline-flex justify-start items-start w-fit mb-4"
          >
            <div
              role="tab"
              tabIndex={transcriptTab === "diarized" ? 0 : -1}
              aria-selected={transcriptTab === "diarized"}
              aria-controls="diarized-transcript-panel"
              id="diarized-transcript-tab"
              onClick={() => setTranscriptTab("diarized")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                }
              }}
              data-state={
                transcriptTab === "diarized" ? "selected" : "unselected"
              }
              className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                transcriptTab === "diarized" ? "bg-card" : ""
              }`}
            >
              <div
                className={`text-sm font-medium font-['Inter'] leading-5 ${
                  transcriptTab === "diarized"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Diarized
              </div>
            </div>
            <div
              role="tab"
              tabIndex={transcriptTab === "raw" ? 0 : -1}
              aria-selected={transcriptTab === "raw"}
              aria-controls="raw-transcript-panel"
              id="raw-transcript-tab"
              onClick={() => setTranscriptTab("raw")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setTranscriptTab("raw");
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  setTranscriptTab("diarized");
                }
              }}
              data-state={transcriptTab === "raw" ? "selected" : "unselected"}
              className={`px-3 py-1.5 rounded-[3px] flex justify-start items-start gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                transcriptTab === "raw" ? "bg-card" : ""
              }`}
            >
              <div
                className={`text-sm font-medium font-['Inter'] leading-5 ${
                  transcriptTab === "raw"
                    ? "text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                Raw
              </div>
            </div>
          </div>

          {/* FR4: Partial Transcript Banner */}
          {(() => {
            const hasDiarization = diarization.length > 0;
            const hasTurnGaps =
              hasDiarization &&
              diarization.some(
                (turn, idx) =>
                  turn.turnIndex !== undefined &&
                  idx > 0 &&
                  diarization[idx - 1].turnIndex !== undefined &&
                  turn.turnIndex! - diarization[idx - 1].turnIndex! > 1
              );
            const hasRawOnly = rawText.length > 0 && !hasDiarization;
            const hasEmptySegments =
              hasDiarization &&
              diarization.some((turn) => !turn.text || turn.text.trim() === "");
            const isPartialTranscript =
              hasTurnGaps || hasRawOnly || hasEmptySegments;
            return isPartialTranscript ? (
              <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-200" />
                  <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                    Transcript incomplete — some segments may be missing
                  </p>
                </div>
              </div>
            ) : null;
          })()}

          {/* Header with icon and export buttons */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <SoundWaveIcon />
              <h2 className="text-xl font-semibold text-primary leading-7">
                {transcriptTab === "diarized"
                  ? "Diarization"
                  : "Raw Transcript"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {diarization.length > 0 && transcriptTab === "diarized" && (
                <Button
                  onClick={() => setShowPlayback(!showPlayback)}
                  variant="outline"
                  className="flex items-center gap-2"
                  aria-label="Toggle simulated playback"
                >
                  <Play className="h-4 w-4" />
                  <span>Simulated Playback</span>
                </Button>
              )}
              {!isReadOnly && (
                <>
                  <Button
                    onClick={handleExportCsv}
                    disabled={diarization.length === 0}
                    className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                    aria-label="Export diarization as CSV"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export CSV</span>
                  </Button>
                  <Button
                    onClick={handleDownloadJson}
                    disabled={diarization.length === 0}
                    className="flex items-center gap-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                    aria-label="Export diarization as JSON"
                  >
                    <FileJson className="h-4 w-4" />
                    <span>Export JSON</span>
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Simulated Playback Component */}
          {showPlayback &&
            transcriptTab === "diarized" &&
            diarization.length > 0 && (
              <div className="mb-4">
                <SimulatedPlayback
                  segments={diarization}
                  onActiveSegmentChange={setActiveSegmentIndex}
                />
              </div>
            )}

          {/* Content */}
          {transcriptTab === "raw" ? (
            <div
              role="tabpanel"
              id="raw-transcript-panel"
              aria-labelledby="raw-transcript-tab"
              tabIndex={0}
            >
              {/* FR4: Partial Transcript Banner for Raw Tab */}
              {(() => {
                const isPartialRaw =
                  rawText.length > 0 &&
                  (rawText.trim().endsWith("...") ||
                    rawText.length < 100 ||
                    (diarization.length > 0 &&
                      rawText.length < diarization.length * 50));
                return isPartialRaw ? (
                  <div className="mb-4 p-3 rounded-md bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-800 dark:text-amber-200" />
                      <p className="text-sm text-amber-800 dark:text-amber-200 font-medium">
                        Transcript incomplete — some segments may be missing
                      </p>
                    </div>
                  </div>
                ) : null;
              })()}
              {rawText ? (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm whitespace-pre-wrap text-foreground leading-6">
                    {redactPII(rawText)}
                  </p>
                </div>
              ) : (
                <p className="text-muted-foreground">
                  Raw transcript not available.
                </p>
              )}
            </div>
          ) : (
            <div
              role="tabpanel"
              id="diarized-transcript-panel"
              aria-labelledby="diarized-transcript-tab"
              tabIndex={0}
            >
              {diarization.length === 0 ? (
                <p className="text-muted-foreground">
                  Diarized transcript not available.
                </p>
              ) : (
                <div className="flex flex-col">
                  {/* Table Header */}
                  <div className="flex border-b border-border">
                    <div className="w-16 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Turn
                      </div>
                    </div>
                    <div className="w-28 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Speaker
                      </div>
                    </div>
                    <div className="flex-1 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Text
                      </div>
                    </div>
                    <div className="w-28 p-3">
                      <div className="text-sm font-bold text-muted-foreground line-clamp-1">
                        Sentiment
                      </div>
                    </div>
                  </div>

                  {/* Table Rows */}
                  {diarization.map((turn, idx) => {
                    const isEven = idx % 2 === 0;
                    const isActive = activeSegmentIndex === idx;
                    const sentimentType = getSentimentType(
                      turn.sentiment || "Calm"
                    );
                    const sentimentLabel = getSentimentLabel(
                      turn.sentiment || "Calm"
                    );

                    return (
                      <div
                        key={turn.turnIndex ?? idx}
                        data-segment-index={idx}
                        className={`flex border-b border-border transition-all duration-300 ${
                          isActive
                            ? "bg-primary/20 border-l-4 border-l-primary shadow-sm"
                            : isEven
                            ? "bg-primary/10"
                            : ""
                        }`}
                        role="row"
                        aria-label={`Segment ${idx + 1}, ${turn.speaker}, ${
                          isActive ? "currently playing" : ""
                        }`}
                        aria-current={isActive ? "true" : undefined}
                      >
                        {/* Turn Column */}
                        <div className="w-16 p-3">
                          <div className="text-sm text-foreground line-clamp-1">
                            {turn.turnIndex ?? idx}
                          </div>
                        </div>
                        {/* Speaker Column - FR4: Speaker Fallback */}
                        <div className="w-28 p-3">
                          <SpeakerLabel
                            speaker={turn.speaker}
                            turnIndex={turn.turnIndex ?? idx}
                          />
                        </div>
                        {/* Text Column */}
                        <div className="flex-1 p-3">
                          <div className="text-sm text-foreground leading-5">
                            {redactPII(turn.text)}
                          </div>
                        </div>
                        {/* Sentiment Column */}
                        <div className="w-28 px-3 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <SentimentIcon type={sentimentType} />
                            <span className="text-sm text-foreground line-clamp-1">
                              {sentimentLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Column */}
      <div className="flex flex-col gap-5 w-full">
        {/* Conversation Notes Section */}
        <ConversationNotesSection call={call} isReadOnly={isReadOnly} />

        {/* Flags Section */}
        <FlagsSection call={call} isReadOnly={isReadOnly} />

        {/* Detected Anomalies Section */}
        <DetectedAnomaliesSection />

        {/* AI Insights Section */}
        <AIInsightsSection />
      </div>
    </div>
  );
}

interface ConversationNote {
  id: string;
  text: string;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  updatedBy?: string;
}

function ConversationNotesSection({
  call,
  isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  const selectedProfile = useProfileStore((state) => state.selectedProfile);

  // Persist notes to localStorage, keyed by callId
  const storageKey = `conversation-notes-${call.callId}`;
  const [notes, setNotes] = useLocalStorage<ConversationNote[]>(storageKey, []);

  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAddNote = () => {
    setIsAddingNote(true);
    setNoteText("");
    setError(null);
  };

  const handleEditNote = (note: ConversationNote) => {
    setEditingNoteId(note.id);
    setNoteText(note.text);
    setError(null);
  };

  const handleDeleteNote = (noteId: string) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
  };

  const handleSaveNote = () => {
    const trimmedText = noteText.trim();
    if (!trimmedText) {
      setError("Note text is required");
      return;
    }
    if (trimmedText.length > 1000) {
      setError("Note must be 1000 characters or less");
      return;
    }

    const now = new Date().toISOString();
    const userName = selectedProfile?.label || "User";

    if (editingNoteId) {
      // Update existing note
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingNoteId
            ? {
                ...note,
                text: trimmedText,
                updatedAt: now,
                updatedBy: userName,
              }
            : note
        )
      );
      setEditingNoteId(null);
    } else {
      // Add new note
      const newNote: ConversationNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        text: trimmedText,
        createdAt: now,
        createdBy: userName,
      };
      setNotes((prev) => [...prev, newNote]);
      setIsAddingNote(false);
    }

    setNoteText("");
    setError(null);
  };

  const handleCancel = () => {
    setIsAddingNote(false);
    setEditingNoteId(null);
    setNoteText("");
    setError(null);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px]">
          Conversation Notes
        </h2>
        {!isReadOnly && !isAddingNote && !editingNoteId && (
          <Button variant="outline" onClick={handleAddNote} className="text-sm">
            + Add Note
          </Button>
        )}
      </div>

      {/* Add/Edit Note Form */}
      {(isAddingNote || editingNoteId) && (
        <div className="mb-4 p-4 rounded-lg border border-primary/20 bg-background">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                {editingNoteId ? "Edit Note" : "New Note"}
              </label>
              <textarea
                value={noteText}
                onChange={(e) => {
                  setNoteText(e.target.value);
                  setError(null);
                }}
                placeholder="Enter your note about this conversation..."
                className="w-full min-h-[100px] p-3 rounded-md border border-input bg-background text-foreground text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                autoFocus
              />
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-muted-foreground">
                  {noteText.length}/1000 characters
                </span>
                {error && (
                  <span className="text-xs text-destructive">{error}</span>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCancel} size="sm">
                Cancel
              </Button>
              <Button
                onClick={handleSaveNote}
                size="sm"
                disabled={!noteText.trim()}
              >
                {editingNoteId ? "Save Changes" : "Add Note"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Notes List */}
      {notes.length > 0 ? (
        <div className="space-y-3">
          {notes
            .filter((note) => editingNoteId !== note.id) // Hide note being edited
            .map((note) => (
              <div
                key={note.id}
                className="p-4 rounded-lg border border-border bg-background"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <p className="text-sm text-foreground whitespace-pre-wrap leading-5">
                      {note.text}
                    </p>
                  </div>
                  {!isReadOnly && (
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditNote(note)}
                        className="h-8 w-8 p-0"
                        aria-label="Edit note"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteNote(note.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        aria-label="Delete note"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {note.updatedAt ? (
                    <>
                      Updated by {note.updatedBy} on{" "}
                      {formatDate(note.updatedAt)}
                    </>
                  ) : (
                    <>
                      Created by {note.createdBy} on{" "}
                      {formatDate(note.createdAt)}
                    </>
                  )}
                </div>
              </div>
            ))}
        </div>
      ) : !isAddingNote && !editingNoteId ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <p className="text-muted-foreground mb-2">No notes yet</p>
          <p className="text-sm text-muted-foreground mb-4">
            Start capturing key observations from the call
          </p>
          {!isReadOnly && (
            <Button
              variant="outline"
              onClick={handleAddNote}
              className="text-sm"
            >
              + Add your first note
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function FlagsSection({
  call,
  isReadOnly: _isReadOnly = false,
}: {
  call: Call;
  isReadOnly?: boolean;
}) {
  const flags = call.flags || [];
  const anomaly = call.anomaly || { flag: "Green" as const, justification: [] };

  let flagItems: Array<{
    code: string;
    description: string;
    severity: "high" | "medium" | "low";
  }> = [];

  if (flags.length > 0) {
    flagItems = flags.map((flag) => ({
      code: flag.code,
      description: redactPII(flag.description),
      severity: flag.severity,
    }));
  } else if (anomaly.justification && anomaly.justification.length > 0) {
    const severity =
      anomaly.flag === "Red"
        ? "high"
        : anomaly.flag === "Yellow"
        ? "medium"
        : "low";
    flagItems = anomaly.justification.map((j, idx) => ({
      code: `FLAG_${idx + 1}`,
      description: redactPII(j),
      severity,
    }));
  }

  const criticalFlags = flagItems.filter((f) => f.severity === "high");
  const warningFlags = flagItems.filter((f) => f.severity === "medium");
  const goodFlags = flagItems.filter((f) => f.severity === "low");

  if (flagItems.length === 0) {
    return (
      <div className="p-6 rounded-lg border border-primary/30 bg-card">
        <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
          Flags
        </h2>
        <p className="text-muted-foreground">No flags detected</p>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        Flags
      </h2>
      <div className="flex flex-col gap-4">
        {criticalFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-red-500 bg-red-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-red-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM14 9C14.5523 9 15 9.44771 15 10C15 10.5523 14.5523 11 14 11H6C5.44772 11 5 10.5523 5 10C5 9.44771 5.44772 9 6 9H14Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Critical - Action Required
              </span>
            </div>

            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Issues Detected:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {criticalFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {warningFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-amber-500 bg-amber-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-amber-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM10.0098 13C10.5621 13 11.0098 13.4477 11.0098 14C11.0098 14.5523 10.5621 15 10.0098 15H10C9.44771 15 9 14.5523 9 14C9 13.4477 9.44771 13 10 13H10.0098ZM10 5C10.5523 5 11 5.44772 11 6V10C11 10.5523 10.5523 11 10 11C9.44771 11 9 10.5523 9 10V6C9 5.44772 9.44771 5 10 5Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Warning
              </span>
            </div>

            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Issues Detected:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {warningFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {goodFlags.length > 0 && (
          <div className="p-4 rounded-lg border border-green-500 bg-green-500/10">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-green-500 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-white"
                  viewBox="0 0 20 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M17 0C18.6569 0 20 1.34315 20 3V17C20 18.6569 18.6569 20 17 20H3C1.34315 20 0 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H17ZM3 2C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H17C17.5523 18 18 17.5523 18 17V3C18 2.44772 17.5523 2 17 2H3ZM12.293 7.29297C12.6835 6.90248 13.3165 6.90246 13.707 7.29297C14.0975 7.68348 14.0975 8.31652 13.707 8.70703L9.70703 12.707C9.31652 13.0975 8.6835 13.0975 8.29297 12.707L6.29297 10.707C5.90244 10.3165 5.90244 9.68349 6.29297 9.29297C6.6835 8.90248 7.31652 8.90246 7.70703 9.29297L9 10.5859L12.293 7.29297Z"
                    fill="currentColor"
                  />
                </svg>
              </div>
              <span className="text-base font-semibold text-foreground">
                Good
              </span>
            </div>

            <div className="mb-3">
              <p className="text-sm font-semibold text-foreground mb-2">
                Notes:
              </p>
              <ul className="list-disc list-inside space-y-1 text-sm text-foreground">
                {goodFlags.map((flag, idx) => (
                  <li key={idx}>
                    <span className="font-semibold">{flag.code}</span>:{" "}
                    {flag.description}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetectedAnomaliesSection() {
  const anomalies = [
    {
      turn: 1,
      note: "Overlapping speech",
      severity: "moderate" as const,
      confidence: 0.81,
    },
    {
      turn: 2,
      note: "Silence gap",
      severity: "moderate" as const,
      confidence: 0.77,
    },
    {
      turn: 3,
      note: "Missing ID verification",
      severity: "critical" as const,
      confidence: 0.89,
    },
  ];

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        Detected Anomalies
      </h2>
      <div className="flex flex-col">
        {/* Table Header */}
        <div className="flex border-b border-border">
          <div className="w-16 p-3">
            <div className="text-sm font-bold text-muted-foreground">Turn</div>
          </div>
          <div className="flex-1 p-3">
            <div className="text-sm font-bold text-muted-foreground">Note</div>
          </div>
          <div className="w-28 p-3">
            <div className="text-sm font-bold text-muted-foreground">
              Severity
            </div>
          </div>
          <div className="w-24 p-3">
            <div className="text-sm font-bold text-muted-foreground">
              Confidence
            </div>
          </div>
        </div>

        {/* Table Rows */}
        {anomalies.map((anomaly, idx) => (
          <div
            key={idx}
            className={`flex border-b border-border ${
              idx % 2 === 0 ? "bg-primary/10" : ""
            }`}
          >
            <div className="w-16 p-3">
              <div className="text-sm text-foreground">{anomaly.turn}</div>
            </div>
            <div className="flex-1 p-3">
              <div className="text-sm text-foreground">{anomaly.note}</div>
            </div>
            <div className="w-28 p-3">
              <AnomalyBadge type={anomaly.severity} />
            </div>
            <div className="w-24 p-3">
              <div className="text-sm text-foreground">
                {anomaly.confidence.toFixed(2)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIInsightsSection() {
  const insights = [
    "Detected empathetic phrase with 0.91 confidence.",
    "Possible missing compliance confirmation at 01:28.",
    "Sentiment recovered from negative to positive after 01:00.",
  ];
  const alignment = 92;

  return (
    <div className="p-6 rounded-lg border border-primary/30 bg-card">
      <h2 className="text-xl font-semibold text-primary leading-7 tracking-[-0.1px] mb-4">
        AI Insights
      </h2>
      <div className="flex flex-col gap-3">
        <ul className="list-disc list-inside space-y-2 text-sm text-foreground">
          {insights.map((insight, idx) => (
            <li key={idx}>{insight}</li>
          ))}
        </ul>
        <div className="mt-2 pt-3 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              AI-Human Alignment:
            </span>
            <span className="text-sm font-semibold text-primary">
              {alignment}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SoundWaveIcon() {
  return (
    <div className="w-6 h-6 relative overflow-hidden">
      <div className="w-0.5 h-1.5 left-[1px] top-[9px] absolute bg-foreground" />
      <div className="w-0.5 h-2.5 left-[6px] top-[7px] absolute bg-foreground" />
      <div className="w-0.5 h-4 left-[11px] top-[3px] absolute bg-foreground" />
      <div className="w-0.5 h-2.5 left-[16px] top-[7px] absolute bg-foreground" />
      <div className="w-0.5 h-1.5 left-[21px] top-[9px] absolute bg-foreground" />
    </div>
  );
}

function SpeakerLabel({
  speaker,
  turnIndex,
}: {
  speaker: string;
  turnIndex: number;
}) {
  const normalizedSpeaker = speaker?.trim() || "";
  const isAgentOrCustomer =
    normalizedSpeaker === "Agent" ||
    normalizedSpeaker === "Customer" ||
    normalizedSpeaker.toLowerCase() === "agent" ||
    normalizedSpeaker.toLowerCase() === "customer";

  if (isAgentOrCustomer) {
    const displayLabel =
      normalizedSpeaker.charAt(0).toUpperCase() +
      normalizedSpeaker.slice(1).toLowerCase();
    return (
      <div className="text-sm text-foreground line-clamp-1">{displayLabel}</div>
    );
  }

  const speakerLabel = turnIndex % 2 === 0 ? "Speaker A" : "Speaker B";
  return (
    <div className="text-sm text-foreground line-clamp-1">{speakerLabel}</div>
  );
}

function SentimentIcon({
  type,
}: {
  type: "sad" | "upset" | "calm" | "happy" | "grateful";
}) {
  const colors = {
    sad: "#EA580C",
    upset: "#B91C1C",
    calm: "#A8A29E",
    happy: "#10B981",
    grateful: "#2DD4BF",
  };

  return (
    <div className="w-6 h-6">
      <svg viewBox="0 0 22 22" fill="none" className="w-[22px] h-[22px]">
        {type === "happy" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM14.2002 12.4004C14.5315 11.9586 15.1578 11.869 15.5996 12.2002C16.0414 12.5315 16.131 13.1578 15.7998 13.5996L15 13C15.7839 13.5879 15.7997 13.6 15.7998 13.6006L15.7979 13.6025C15.797 13.6036 15.7959 13.6051 15.7949 13.6064C15.7929 13.6091 15.7908 13.6126 15.7881 13.6162C15.7825 13.6234 15.7752 13.6327 15.7666 13.6436C15.7494 13.6653 15.7255 13.6937 15.6963 13.7285C15.6376 13.7984 15.5547 13.8938 15.4482 14.0049C15.2362 14.2261 14.926 14.5172 14.5254 14.8086C13.7275 15.3889 12.5254 16 11 16C9.47456 16 8.27255 15.3889 7.47461 14.8086C7.07397 14.5172 6.76382 14.2261 6.55176 14.0049C6.44532 13.8938 6.36235 13.7984 6.30371 13.7285C6.27447 13.6937 6.25062 13.6653 6.2334 13.6436C6.22482 13.6327 6.21747 13.6234 6.21191 13.6162C6.20915 13.6126 6.20708 13.6091 6.20508 13.6064C6.20407 13.6051 6.20296 13.6036 6.20215 13.6025L6.2002 13.6006C6.20057 13.5998 6.2224 13.5832 7 13L6.2002 13.5996C5.86896 13.1578 5.95861 12.5315 6.40039 12.2002C6.8421 11.8691 7.46744 11.9589 7.79883 12.4004L7.7998 12.3994C7.80041 12.4 7.80113 12.4006 7.80176 12.4014C7.80771 12.4089 7.81843 12.4237 7.83496 12.4434C7.86806 12.4828 7.92209 12.5439 7.99512 12.6201C8.1424 12.7738 8.36385 12.983 8.65039 13.1914C9.22745 13.6111 10.0255 14 11 14C11.9745 14 12.7726 13.6111 13.3496 13.1914C13.6361 12.983 13.8576 12.7738 14.0049 12.6201C14.0779 12.5439 14.1319 12.4828 14.165 12.4434C14.1816 12.4237 14.1923 12.4089 14.1982 12.4014L14.2012 12.3975V12.3984L14.2002 12.4004ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "calm" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM14 14C14.5522 14 14.9999 14.4478 15 15C15 15.5523 14.5523 16 14 16H8C7.44772 16 7 15.5523 7 15C7.00007 14.4478 7.44776 14 8 14H14ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "sad" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM11 12C12.5254 12 13.7275 12.6111 14.5254 13.1914C14.9259 13.4827 15.2362 13.7739 15.4482 13.9951C15.5546 14.1061 15.6377 14.2016 15.6963 14.2715C15.7255 14.3062 15.7494 14.3347 15.7666 14.3564C15.7751 14.3672 15.7825 14.3766 15.7881 14.3838C15.7908 14.3873 15.793 14.3909 15.7949 14.3936C15.7959 14.3948 15.7971 14.3964 15.7979 14.3975L15.7998 14.3994C15.7997 14.4 15.7838 14.4121 15 15L15.7998 14.4004C16.131 14.8422 16.0413 15.4685 15.5996 15.7998C15.1579 16.131 14.5326 16.0411 14.2012 15.5996L14.2002 15.6006L14.1982 15.5986C14.1923 15.5911 14.1814 15.5762 14.165 15.5566C14.1319 15.5172 14.0778 15.456 14.0049 15.3799C13.8576 15.2262 13.6361 15.0169 13.3496 14.8086C12.7726 14.389 11.9744 14 11 14C10.0256 14 9.22744 14.3889 8.65039 14.8086C8.36392 15.0169 8.1424 15.2262 7.99512 15.3799C7.92217 15.456 7.86807 15.5172 7.83496 15.5566C7.81853 15.5762 7.80773 15.5911 7.80176 15.5986L7.79883 15.6025V15.6016L7.7998 15.5996C7.46847 16.0414 6.84221 16.131 6.40039 15.7998C5.95875 15.4684 5.869 14.8422 6.2002 14.4004L7 15C6.21622 14.4122 6.20027 14.4 6.2002 14.3994L6.20215 14.3975C6.20295 14.3964 6.20412 14.3948 6.20508 14.3936C6.20705 14.3909 6.2092 14.3873 6.21191 14.3838C6.21746 14.3766 6.22487 14.3672 6.2334 14.3564C6.25061 14.3347 6.27453 14.3063 6.30371 14.2715C6.36235 14.2016 6.44538 14.1061 6.55176 13.9951C6.76382 13.7739 7.07403 13.4827 7.47461 13.1914C8.27254 12.6111 9.47463 12 11 12ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
        {type === "upset" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM11 12C12.5254 12 13.7275 12.6111 14.5254 13.1914C14.926 13.4828 15.2362 13.7739 15.4482 13.9951C15.5547 14.1062 15.6376 14.2016 15.6963 14.2715C15.7255 14.3063 15.7494 14.3347 15.7666 14.3564C15.7752 14.3673 15.7825 14.3766 15.7881 14.3838C15.7908 14.3874 15.7929 14.3909 15.7949 14.3936C15.7959 14.3949 15.797 14.3964 15.7979 14.3975L15.7998 14.3994C15.7997 14.3999 15.7884 14.4083 15.3213 14.7588L15.7998 14.4004C16.131 14.8422 16.0414 15.4685 15.5996 15.7998C15.1578 16.131 14.5315 16.0414 14.2002 15.5996V15.6006L14.2012 15.6025L14.1982 15.5986C14.1923 15.5911 14.1816 15.5763 14.165 15.5566C14.1319 15.5172 14.0779 15.4561 14.0049 15.3799C13.8576 15.2262 13.6361 15.017 13.3496 14.8086C12.7726 14.3889 11.9745 14 11 14C10.0255 14 9.22745 14.3889 8.65039 14.8086C8.36385 15.017 8.1424 15.2262 7.99512 15.3799C7.92209 15.4561 7.86806 15.5172 7.83496 15.5566C7.81843 15.5763 7.80771 15.5911 7.80176 15.5986C7.80076 15.5999 7.79967 15.6008 7.79883 15.6016C7.79894 15.6014 7.79966 15.6003 7.79883 15.5996C7.46744 16.0411 6.8421 16.1309 6.40039 15.7998C5.95861 15.4685 5.86896 14.8422 6.2002 14.4004L6.67871 14.7588C6.21605 14.4117 6.20051 14.4001 6.2002 14.3994L6.20215 14.3975C6.20296 14.3964 6.20407 14.3949 6.20508 14.3936C6.20708 14.3909 6.20915 14.3874 6.21191 14.3838C6.21747 14.3766 6.22482 14.3673 6.2334 14.3564C6.25062 14.3347 6.27447 14.3063 6.30371 14.2715C6.36235 14.2016 6.44532 14.1062 6.55176 13.9951C6.76382 13.7739 7.07397 13.4828 7.47461 13.1914C8.27255 12.6111 9.47456 12 11 12ZM5.57129 6.62891C5.77635 6.11625 6.35841 5.86646 6.87109 6.07129L9.37109 7.07129C9.88377 7.27636 10.1336 7.85839 9.92871 8.37109C9.72364 8.88375 9.1416 9.13358 8.62891 8.92871L6.12891 7.92871C5.61628 7.72362 5.36644 7.14158 5.57129 6.62891ZM15.1289 6.07129C15.6416 5.86642 16.2236 6.11625 16.4287 6.62891C16.6336 7.14161 16.3838 7.72364 15.8711 7.92871L13.3711 8.92871C12.8584 9.13354 12.2764 8.88375 12.0713 8.37109C11.8664 7.85842 12.1163 7.27637 12.6289 7.07129L15.1289 6.07129Z"
            fill={colors[type]}
          />
        )}
        {type === "grateful" && (
          <path
            d="M11 0C17.0751 0 22 4.92487 22 11C22 17.0751 17.0751 22 11 22C4.92487 22 0 17.0751 0 11C0 4.92487 4.92487 0 11 0ZM11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11C20 6.02944 15.9706 2 11 2ZM17 11C17.2943 11 17.5737 11.1297 17.7637 11.3545C17.9537 11.5793 18.0354 11.8768 17.9863 12.167C17.7079 13.8146 16.849 15.3082 15.5654 16.3779C14.2884 17.4421 12.6743 18.0159 11.0127 17.999L11.0137 18C11.0091 18.0001 11.0045 17.999 11 17.999C10.9955 17.999 10.9909 18.0001 10.9863 18V17.999C9.32506 18.0157 7.71132 17.4419 6.43457 16.3779C5.151 15.3082 4.29208 13.8145 4.01367 12.167C3.96465 11.8768 4.04633 11.5793 4.23633 11.3545C4.42633 11.1297 4.70568 11 5 11H17ZM6.33496 13C6.64384 13.7077 7.1132 14.3404 7.71484 14.8418C8.63186 15.606 9.79276 16.0167 10.9863 16C10.9954 15.9999 11.0046 15.9999 11.0137 16C12.2072 16.0167 13.3681 15.606 14.2852 14.8418C14.8868 14.3404 15.3562 13.7077 15.665 13H6.33496ZM8.00977 7C8.56205 7 9.00977 7.44772 9.00977 8C9.00977 8.55229 8.56205 9 8.00977 9H8C7.44772 9 7 8.55229 7 8C7 7.44772 7.44772 7 8 7H8.00977ZM14.0098 7C14.5621 7 15.0098 7.44772 15.0098 8C15.0098 8.55229 14.5621 9 14.0098 9H14C13.4477 9 13 8.55229 13 8C13 7.44772 13.4477 7 14 7H14.0098Z"
            fill={colors[type]}
          />
        )}
      </svg>
    </div>
  );
}

function AnomalyBadge({ type }: { type: "moderate" | "critical" }) {
  if (type === "moderate") {
    return (
      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-amber-400">
        <svg className="w-4 h-4" viewBox="0 0 15 15" fill="none">
          <path
            d="M7.33301 0C11.383 0 14.6668 3.28307 14.667 7.33301C14.667 11.3831 11.3831 14.667 7.33301 14.667C3.28307 14.6668 0 11.383 0 7.33301C0.000175678 3.28318 3.28318 0.000175681 7.33301 0ZM7.33301 9.33301C6.96497 9.33318 6.66699 9.63192 6.66699 10C6.66699 10.3681 6.96497 10.6668 7.33301 10.667H7.33984C7.70803 10.667 8.00684 10.3682 8.00684 10C8.00684 9.63181 7.70803 9.33301 7.33984 9.33301H7.33301ZM7.33301 4C6.96497 4.00018 6.66699 4.29891 6.66699 4.66699V7.33301C6.66699 7.70109 6.96497 7.99982 7.33301 8C7.7012 8 8 7.7012 8 7.33301V4.66699C8 4.2988 7.7012 4 7.33301 4Z"
            fill="#FC8600"
          />
        </svg>
        <span className="text-xs font-medium text-amber-600 leading-3">
          Moderate
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-red-500">
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
        <g clipPath="url(#clip0)">
          <path
            d="M7.99951 0.666687C12.0495 0.666687 15.3333 3.94976 15.3335 7.99969C15.3335 12.0498 12.0496 15.3337 7.99951 15.3337C3.94957 15.3335 0.666504 12.0497 0.666504 7.99969C0.66668 3.94986 3.94968 0.666863 7.99951 0.666687ZM5.3335 7.33368C4.96542 7.33368 4.66668 7.63165 4.6665 7.99969C4.6665 8.36788 4.96531 8.66669 5.3335 8.66669H10.6665C11.0347 8.66669 11.3335 8.36788 11.3335 7.99969C11.3333 7.63165 11.0346 7.33368 10.6665 7.33368H5.3335Z"
            fill="#EC221F"
          />
        </g>
        <defs>
          <clipPath id="clip0">
            <rect width="16" height="16" fill="white" />
          </clipPath>
        </defs>
      </svg>
      <span className="text-xs font-medium text-red-600 leading-3">
        Critical
      </span>
    </div>
  );
}

