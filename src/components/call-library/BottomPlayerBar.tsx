import { useState, useRef, useEffect } from "react";
import { endpoints } from "@/api/endpoints";
import type { CallRecord } from "@/lib/call-mappers";

interface BottomPlayerBarProps {
  call: CallRecord;
  onClose?: () => void;
  onTranscriptClick?: () => void;
  onNotesClick?: () => void;
}

export function BottomPlayerBar({
  call,
  onClose,
  onTranscriptClick,
  onNotesClick,
}: BottomPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const volumeSliderRef = useRef<HTMLDivElement>(null);

  // Build audio URL from callId
  const audioSrc = `${endpoints.calls()}/${call.callId}/audio`;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      if (!isDragging) {
        setCurrentTime(audio.currentTime);
      }
    };
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      onClose?.();
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isDragging, onClose]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  // Close volume slider when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        showVolumeSlider &&
        volumeSliderRef.current &&
        !volumeSliderRef.current.contains(event.target as Node) &&
        !(event.target as HTMLElement).closest(
          'button[aria-label="Volume control"]'
        )
      ) {
        setShowVolumeSlider(false);
      }
    };

    if (showVolumeSlider) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showVolumeSlider]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    audio.currentTime = newTime;
  };

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => {
    setIsDragging(false);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = currentTime;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleVolumeSlider = () => {
    setShowVolumeSlider(!showVolumeSlider);
  };

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Format call info: callId | companyProject | agent | dateTime
  const callInfo = `${call.callId} | ${call.companyProject} | ${call.agent} | ${call.dateTime}`;

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const progressWidth = Math.min((progressPercentage / 100) * 384, 384);
  const handlePosition = Math.max(0, Math.min(progressWidth - 10, 374));

  // Determine number of sound wave lines based on volume level
  const getVolumeWaveLines = () => {
    if (isMuted || volume === 0) return 0;
    if (volume < 0.33) return 1;
    if (volume < 0.66) return 2;
    return 3;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 w-full p-6 border-t border-black bg-background z-50">
      <div className="w-full max-w-[1511px] mx-auto inline-flex justify-start items-center gap-6">
        {/* Call Info */}
        <div className="justify-start text-foreground text-sm font-normal font-['Inter'] leading-5 line-clamp-1 flex-shrink-0">
          {callInfo}
        </div>

        {/* Play/Pause Button */}
        <button
          onClick={togglePlayPause}
          className="size-6 relative overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            // Pause Icon - Two vertical rectangles
            <div className="size-6 relative overflow-hidden">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="7"
                  y="5"
                  width="3"
                  height="14"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
                <rect
                  x="14"
                  y="5"
                  width="3"
                  height="14"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
            </div>
          ) : (
            // Play Icon - Triangle pointing right
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 5L18 12L8 19V5Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
                className="text-foreground"
              />
            </svg>
          )}
        </button>

        {/* Volume Icon and Control */}
        <div className="relative flex items-center flex-shrink-0">
          <button
            onClick={toggleVolumeSlider}
            className="size-6 relative overflow-hidden cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center"
            aria-label="Volume control"
          >
            {isMuted || volume === 0 ? (
              // Muted Icon
              <div className="size-6 relative overflow-hidden">
                <div className="w-2 h-3.5 left-[2px] top-[5px] absolute outline outline-2 outline-offset-[-1px] outline-black" />
                <div className="w-[1.46px] h-2 left-[15.54px] top-[8.46px] absolute outline outline-2 outline-offset-[-1px] outline-black" />
              </div>
            ) : (
              // Volume Icon with sound waves
              <svg
                className="w-6 h-6"
                viewBox="0 0 28 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M11 5L6 9H2V15H6L11 19V5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                {getVolumeWaveLines() >= 1 && (
                  <path
                    d="M15.54 8.46C16.4774 9.39756 17.0039 10.6692 17.0039 12C17.0039 13.3308 16.4774 14.6024 15.54 15.54"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                )}
                {getVolumeWaveLines() >= 2 && (
                  <path
                    d="M19.07 4.93C20.9447 6.80729 21.9979 9.34823 21.9979 12C21.9979 14.6518 20.9447 17.1927 19.07 19.07"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                )}
                {getVolumeWaveLines() >= 3 && (
                  <path
                    d="M22.5 2.5C24.7091 4.70914 26 7.70914 26 12C26 16.2909 24.7091 19.2909 22.5 21.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                )}
              </svg>
            )}
          </button>

          {/* Volume Slider - appears on click (vertical) */}
          {showVolumeSlider && (
            <div
              ref={volumeSliderRef}
              className="absolute left-8 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 bg-card p-3 rounded-lg shadow-lg border border-border z-50"
            >
              <div className="relative w-2 h-20">
                <div className="absolute inset-0 w-2 bg-muted rounded-full" />
                <div
                  className="absolute bottom-0 left-0 w-2 bg-slate-900 rounded-full"
                  style={{ height: `${(isMuted ? 0 : volume) * 100}%` }}
                />
                <div
                  className="absolute left-1/2 -translate-x-1/2 bg-white rounded-full border-2 border-slate-900 cursor-pointer hover:scale-110 transition-transform"
                  style={{
                    width: "12px",
                    height: "12px",
                    bottom: `${(isMuted ? 0 : volume) * 100}%`,
                    transform: "translateX(-50%) translateY(50%)",
                  }}
                />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  style={{ writingMode: "vertical-lr", direction: "rtl" }}
                  aria-label="Volume"
                />
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-96 h-2 relative flex-shrink-0">
          <div className="w-96 h-2 left-0 top-0 absolute bg-muted rounded-[40px]" />
          <div
            className="w-52 h-2 left-0 top-0 absolute bg-slate-900 rounded-[40px]"
            style={{ width: `${progressWidth}px` }}
          />
          <div
            className="size-5 left-0 top-[-6px] absolute bg-white rounded-full border-2 border-slate-900 cursor-pointer hover:scale-110 transition-transform"
            style={{ left: `${handlePosition}px` }}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
          />
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            style={{ zIndex: 10 }}
          />
        </div>

        {/* Time Display */}
        <div className="justify-start text-foreground text-sm font-normal font-['Inter'] leading-5 line-clamp-1 flex-shrink-0">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>

        {/* Transcript Button */}
        <div className="flex justify-start items-center gap-2 flex-shrink-0">
          <button
            onClick={onTranscriptClick}
            className="size-6 relative overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            aria-label="View transcript"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
            >
              <path
                d="M14.5 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V7.5L14.5 2Z"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M14 2V8H20"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 13H8"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M16 17H8"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M10 9H8"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="justify-start text-foreground text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
            Transcript
          </div>
        </div>

        {/* Notes Button */}
        <div className="flex justify-start items-center gap-2 flex-shrink-0">
          <button
            onClick={onNotesClick}
            className="size-6 relative overflow-hidden flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity"
            aria-label="View notes"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
            >
              <path
                d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M18.5 2.49998C18.8978 2.10216 19.4374 1.87866 20 1.87866C20.5626 1.87866 21.1022 2.10216 21.5 2.49998C21.8978 2.89781 22.1213 3.43737 22.1213 3.99998C22.1213 4.56259 21.8978 5.10216 21.5 5.49998L12 15L8 16L9 12L18.5 2.49998Z"
                stroke="#62748E"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className="justify-start text-foreground text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
            Notes
          </div>
        </div>
      </div>

      {/* Hidden Audio Element */}
      <audio ref={audioRef} src={audioSrc} preload="metadata" />
    </div>
  );
}

