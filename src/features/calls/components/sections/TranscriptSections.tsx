import { useState } from "react";
import { Edit2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { redactPII } from "@/lib/pii-redaction";
import { useProfileStore } from "@/store/profileStore";
import type { Call } from "@/types/call";

import { AnomalyBadge } from "../ui/AnomalyBadge";
import { SentimentIcon } from "../ui/SentimentIcon";
import { SoundWaveIcon } from "../ui/SoundWaveIcon";
import { SpeakerLabel } from "../ui/SpeakerLabel";

interface ConversationNote {
  id: string;
  text: string;
  createdAt: string;
  createdBy: string;
  updatedAt?: string;
  updatedBy?: string;
}

export function ConversationNotesSection({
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

export function FlagsSection({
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

export function DetectedAnomaliesSection() {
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

export function AIInsightsSection() {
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
