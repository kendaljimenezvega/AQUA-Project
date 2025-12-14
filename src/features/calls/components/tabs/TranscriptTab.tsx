import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Download,
  FileJson,
  Play,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { redactPII } from "@/lib/pii-redaction";
import type { Call } from "@/types/call";

import { SimulatedPlayback } from "../SimulatedPlayback";
import {
  AIInsightsSection,
  ConversationNotesSection,
  DetectedAnomaliesSection,
  FlagsSection,
} from "../sections/TranscriptSections";
import { AnomalyBadge } from "../ui/AnomalyBadge";
import { SentimentIcon } from "../ui/SentimentIcon";
import { SoundWaveIcon } from "../ui/SoundWaveIcon";
import { SpeakerLabel } from "../ui/SpeakerLabel";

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

