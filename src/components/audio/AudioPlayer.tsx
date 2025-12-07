import { useState, useRef, useEffect } from "react";
import { endpoints } from "@/api/endpoints";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AudioPlayerProps {
  audioUrl: string | null;
  callId: string;
  onPlay?: () => void;
  onPause?: () => void;
}

export function AudioPlayer({
  audioUrl,
  callId,
  onPlay,
  onPause,
}: AudioPlayerProps) {
  const volumeSliderRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);

  // Speed options for playback
  const speedOptions = [0.5, 1, 1.5, 2];

  // Build audio URL from callId if audioUrl is not provided
  const audioSrc = audioUrl || `${endpoints.calls()}/${callId}/audio`;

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
      onPause?.();
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [isDragging, onPause]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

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
      onPause?.();
    } else {
      audio.play();
      setIsPlaying(true);
      onPlay?.();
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

  const handleSpeedChange = (value: string) => {
    const newSpeed = parseFloat(value);
    setPlaybackRate(newSpeed);
  };

  // Determine number of sound wave lines based on volume level
  const getVolumeWaveLines = () => {
    if (isMuted || volume === 0) return 0;
    if (volume < 0.33) return 1;
    if (volume < 0.66) return 2;
    return 3;
  };

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;
  const progressWidth = Math.min((progressPercentage / 100) * 384, 384); // 96 * 4 (w-96 = 384px), clamp to max
  const handlePosition = Math.max(0, Math.min(progressWidth - 10, 374)); // Center the handle (size-5 = 20px, so -10px to center), clamp between 0 and 374

  if (!audioUrl && !callId) {
    return (
      <div>
        <p className="text-muted-foreground">Audio not available</p>
      </div>
    );
  }

  return (
    <>
      {/* Audio Element (hidden) */}
      <audio ref={audioRef} src={audioSrc} preload="metadata" />

      {/* Controls - Matching the design */}
      <div className="self-stretch inline-flex justify-start items-center gap-6">
        {/* Play/Pause Button */}
        <button
          onClick={togglePlayPause}
          className="size-6 relative overflow-visible cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center text-foreground"
          aria-label={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            /* Pause Icon - Two vertical rectangles */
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
          ) : (
            /* Play Icon - Outlined triangle pointing right */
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
              />
            </svg>
          )}
        </button>

        {/* Volume Icon and Control */}
        <div className="relative flex items-center">
          <button
            onClick={toggleVolumeSlider}
            className="size-6 relative overflow-visible cursor-pointer hover:opacity-80 transition-opacity flex items-center justify-center text-foreground"
            style={{ overflow: "visible" }}
            aria-label="Volume control"
          >
            {isMuted || volume === 0 ? (
              /* Muted Icon - Speaker with X */
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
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
                <path
                  d="M23 9L17 15M17 9L23 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              /* Volume Icon - Speaker with sound waves (number of waves based on volume) */
              <svg
                className="w-6 h-6"
                viewBox="0 0 28 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{ overflow: "visible" }}
              >
                {/* Speaker */}
                <path
                  d="M11 5L6 9H2V15H6L11 19V5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                {/* Sound waves - show 1, 2, or 3 lines based on volume */}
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
                {/* Background track */}
                <div className="absolute inset-0 w-2 bg-muted rounded-full" />

                {/* Progress fill */}
                <div
                  className="absolute bottom-0 left-0 w-2 bg-primary rounded-full"
                  style={{ height: `${(isMuted ? 0 : volume) * 100}%` }}
                />

                {/* Handle */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 bg-background rounded-full border-2 border-primary cursor-pointer hover:scale-110 transition-transform"
                  style={{
                    width: "12px",
                    height: "12px",
                    bottom: `${(isMuted ? 0 : volume) * 100}%`,
                    transform: "translateX(-50%) translateY(50%)",
                  }}
                />

                {/* Hidden range input for interaction */}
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

        {/* Speed Control */}
        <div className="relative flex items-center">
          <Select
            value={playbackRate.toString()}
            onValueChange={handleSpeedChange}
          >
            <SelectTrigger className="w-auto h-6 px-0 text-xs border-0 bg-transparent text-foreground hover:opacity-80 cursor-pointer shadow-none focus:ring-0 focus:ring-offset-0">
              <SelectValue className="text-foreground">
                {playbackRate === 1 ? "1x" : playbackRate.toFixed(2) + "x"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {speedOptions.map((speed) => (
                <SelectItem key={speed} value={speed.toString()}>
                  {speed === 1 ? "1x" : speed.toFixed(2) + "x"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Progress Bar */}
        <div className="w-96 h-2 relative">
          {/* Background track */}
          <div className="w-96 h-2 left-0 top-0 absolute bg-muted rounded-[40px]" />

          {/* Progress fill */}
          <div
            className="h-2 left-0 top-0 absolute bg-primary rounded-[40px]"
            style={{ width: `${progressWidth}px` }}
          />

          {/* Handle */}
          <div
            className="size-5 left-0 top-[-6px] absolute bg-background rounded-full border-2 border-primary cursor-pointer hover:scale-110 transition-transform"
            style={{ left: `${handlePosition}px` }}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
          />

          {/* Hidden range input for seeking */}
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
        <div className="justify-start text-primary text-sm font-normal font-['Inter'] leading-5 line-clamp-1">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>
    </>
  );
}
