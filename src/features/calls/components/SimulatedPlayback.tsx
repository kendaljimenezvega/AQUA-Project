import { useState, useEffect, useRef, useCallback } from "react";
import { Play, Pause, Square, Info, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { TranscriptionDiarization } from "@/types/call";

interface SimulatedPlaybackProps {
  segments: TranscriptionDiarization[];
  onActiveSegmentChange?: (index: number) => void;
  segmentDelay?: number; // milliseconds between segments
}

export function SimulatedPlayback({
  segments,
  onActiveSegmentChange,
  segmentDelay = 1500, // 1.5 seconds default
}: SimulatedPlaybackProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalSegments = segments.length;
  const progress = totalSegments > 0 ? ((currentIndex + 1) / totalSegments) * 100 : 0;

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Notify parent of active segment change
  useEffect(() => {
    onActiveSegmentChange?.(currentIndex);
  }, [currentIndex, onActiveSegmentChange]);

  // Auto-scroll to active segment using querySelector
  useEffect(() => {
    const segmentElement = document.querySelector(
      `[data-segment-index="${currentIndex}"]`
    );
    if (segmentElement) {
      segmentElement.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [currentIndex]);

  const startPlayback = useCallback(() => {
    if (currentIndex >= totalSegments - 1) {
      // Reset to beginning if at end
      setCurrentIndex(0);
    }

    setIsPlaying(true);

    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= totalSegments - 1) {
          // Stop at end
          setIsPlaying(false);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          return prev;
        }
        return prev + 1;
      });
    }, segmentDelay);
  }, [currentIndex, totalSegments, segmentDelay]);

  const pausePlayback = useCallback(() => {
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Reset when segments change
  useEffect(() => {
    if (segments.length === 0) {
      setIsPlaying(false);
      setCurrentIndex(0);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, [segments.length]);

  const stopPlayback = useCallback(() => {
    // Stop at current position (like pause, but clearer intent)
    setIsPlaying(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const restartPlayback = useCallback(() => {
    // Reset to beginning
    setIsPlaying(false);
    setCurrentIndex(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Reset active segment in parent
    onActiveSegmentChange?.(0);
  }, [onActiveSegmentChange]);

  // Keyboard controls - work when playback is active and user is in transcript area
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle if not typing in an input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Space bar: play/pause
      if (e.key === " " && !e.defaultPrevented) {
        const playbackElement = document.querySelector('[data-simulated-playback]');
        const transcriptPanel = document.querySelector('[id="diarized-transcript-panel"]');

        // Only handle if playback is visible and user is in transcript area
        if (playbackElement && transcriptPanel &&
            (transcriptPanel.contains(target) || playbackElement.contains(target))) {
          e.preventDefault();
          if (isPlaying) {
            pausePlayback();
          } else {
            startPlayback();
          }
        }
      }

      // Escape: stop playback at current position
      if (e.key === "Escape" && isPlaying) {
        const playbackElement = document.querySelector('[data-simulated-playback]');
        if (playbackElement) {
          e.preventDefault();
          stopPlayback();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying, startPlayback, pausePlayback, stopPlayback, restartPlayback]);

  if (totalSegments === 0) {
    return null;
  }

  return (
    <div
      data-simulated-playback
      className="w-full p-4 rounded-lg border border-primary/30 bg-card space-y-4"
      role="region"
      aria-label="Simulated playback controls"
    >
      {/* Header with Concept Only badge */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold text-foreground" id="playback-title">
            Simulated Playback
          </h3>
          <Badge variant="outline" className="border-amber-500 text-amber-700 dark:text-amber-400" aria-label="Concept only feature">
            Concept Only
          </Badge>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  aria-label="Learn more about concept playback"
                  aria-describedby="playback-title"
                >
                  <Info className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p className="max-w-xs">
                  This is a concept demonstration. Real-time playback would require
                  timestamp synchronization with audio.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2" role="toolbar" aria-label="Playback controls">
        <Button
          onClick={isPlaying ? pausePlayback : startPlayback}
          variant="default"
          size="sm"
          aria-label={isPlaying ? "Pause playback" : "Start playback"}
          aria-pressed={isPlaying}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 mr-2" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" aria-hidden="true" />
              Play
            </>
          )}
        </Button>
        <Button
          onClick={stopPlayback}
          variant="outline"
          size="sm"
          disabled={!isPlaying}
          aria-label="Stop playback at current position"
        >
          <Square className="h-4 w-4 mr-2" aria-hidden="true" />
          Stop
        </Button>
        <Button
          onClick={restartPlayback}
          variant="outline"
          size="sm"
          disabled={currentIndex === 0 && !isPlaying}
          aria-label="Restart playback from beginning"
        >
          <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" />
          Restart
        </Button>
        <div className="flex-1 text-sm text-muted-foreground ml-4" aria-live="polite" aria-atomic="true">
          Segment <span aria-label={`${currentIndex + 1} of ${totalSegments}`}>{currentIndex + 1}</span> of {totalSegments}
        </div>
      </div>

      {/* Screen reader announcement for current segment */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isPlaying && `Playing segment ${currentIndex + 1} of ${totalSegments}`}
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <Progress value={progress} className="h-2" />
        <div className="text-xs text-muted-foreground text-right">
          {Math.round(progress)}% complete
        </div>
      </div>

      {/* Footer note */}
      <div className="text-xs text-muted-foreground italic pt-2 border-t border-border" role="note">
        <p>
          This is a concept demonstration. Real-time playback would require timestamp
          synchronization with audio. Press Space to play/pause, Escape to stop at current position.
        </p>
      </div>
    </div>
  );
}

