"use client";

import {
  CornersInIcon,
  CornersOutIcon,
  FastForwardIcon,
  PauseIcon,
  PlayIcon,
  RewindIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { recordVideoView } from "@/actions/video";

interface VideoPlayerProps {
  videoId: string;
  src: string;
  poster?: string | null;
  autoPlay?: boolean;
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const paddedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  if (hrs > 0) {
    const paddedMins = mins < 10 ? `0${mins}` : `${mins}`;
    return `${hrs}:${paddedMins}:${paddedSecs}`;
  }
  return `${mins}:${paddedSecs}`;
}

export function VideoPlayer({
  videoId,
  src,
  poster,
  autoPlay = true,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recordedVideoIdRef = useRef<string | null>(null);
  const lastVolumeRef = useRef(1);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2500);
  }, []);

  useEffect(() => {
    if (recordedVideoIdRef.current !== videoId) {
      recordedVideoIdRef.current = videoId;
      void recordVideoView(videoId);
    }
  }, [videoId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    if (autoPlay) {
      video.play().catch(() => {
        setIsPlaying(false);
      });
    }

    return () => {
      video.pause();
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [src, autoPlay]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMove = () => resetHideTimer();
    const handleLeave = () => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    };

    container.addEventListener("mousemove", handleMove);
    container.addEventListener("mouseleave", handleLeave);
    return () => {
      container.removeEventListener("mousemove", handleMove);
      container.removeEventListener("mouseleave", handleLeave);
    };
  }, [resetHideTimer]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const skip = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.currentTime = Math.min(
        Math.max(0, video.currentTime + delta),
        video.duration || 0,
      );
      resetHideTimer();
    },
    [resetHideTimer],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted || video.volume === 0) {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 1;
      video.muted = false;
      video.volume = restored;
      setVolume(restored);
      setIsMuted(false);
    } else {
      lastVolumeRef.current = video.volume;
      video.muted = true;
      setIsMuted(true);
    }
    resetHideTimer();
  }, [resetHideTimer]);

  const handleVolumeChange = (val: number) => {
    const video = videoRef.current;
    if (!video) return;
    if (val > 0) {
      lastVolumeRef.current = val;
    }
    video.volume = val;
    video.muted = val === 0;
    setVolume(val);
    setIsMuted(val === 0);
  };

  const handleSeek = (val: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = val;
    setCurrentTime(val);
  };

  const cycleSpeed = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextIdx = (SPEEDS.indexOf(playbackRate) + 1) % SPEEDS.length;
    const nextSpeed = SPEEDS[nextIdx];
    video.playbackRate = nextSpeed;
    setPlaybackRate(nextSpeed);
  };

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      await container.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.key === " " || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "l") {
        skip(10);
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "j") {
        skip(-10);
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      } else if (e.key.toLowerCase() === "f") {
        void toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay, skip, toggleMute, toggleFullscreen]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="group relative flex h-full w-full items-center justify-center bg-canvas select-none"
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster ?? undefined}
        playsInline
        onClick={togglePlay}
        onPlay={() => {
          setIsPlaying(true);
          resetHideTimer();
        }}
        onPause={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          setIsPlaying(false);
          setShowControls(true);
        }}
        className="h-full w-full cursor-pointer object-contain"
      >
        <track kind="captions" />
      </video>

      {!isPlaying && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label="Play video"
          className="absolute inset-0 flex items-center justify-center bg-canvas/25 transition"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/90 text-accent-ink shadow-xl backdrop-blur-sm transition-transform hover:scale-105">
            <PlayIcon size={28} weight="fill" />
          </span>
        </button>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-linear-to-t from-canvas/95 via-canvas/70 to-transparent px-4 pt-8 pb-3 transition-opacity duration-200 ${
          showControls || !isPlaying
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      >
        <div className="relative mb-2.5 flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Seek video"
            style={{
              background: `linear-gradient(to right, var(--accent) ${progressPercent}%, var(--border-strong) ${progressPercent}%)`,
            }}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-accent transition-all hover:h-2"
          />
        </div>

        <div className="flex items-center justify-between gap-3 text-foreground">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="rounded-lg p-1.5 transition hover:bg-surface-hover/60"
            >
              {isPlaying ? (
                <PauseIcon size={18} weight="fill" />
              ) : (
                <PlayIcon size={18} weight="fill" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skip(-10)}
              title="Back 10s (J)"
              aria-label="Rewind 10 seconds"
              className="rounded-lg p-1.5 text-secondary transition hover:bg-surface-hover/60 hover:text-foreground"
            >
              <RewindIcon size={17} weight="fill" />
            </button>

            <button
              type="button"
              onClick={() => skip(10)}
              title="Forward 10s (L)"
              aria-label="Fast forward 10 seconds"
              className="rounded-lg p-1.5 text-secondary transition hover:bg-surface-hover/60 hover:text-foreground"
            >
              <FastForwardIcon size={17} weight="fill" />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted || volume === 0 ? "Unmute" : "Mute"}
                className="rounded-lg p-1.5 text-secondary transition hover:bg-surface-hover/60 hover:text-foreground"
              >
                {isMuted || volume === 0 ? (
                  <SpeakerSlashIcon size={18} weight="fill" />
                ) : (
                  <SpeakerHighIcon size={18} weight="fill" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="hidden w-16 cursor-pointer accent-accent sm:block"
              />
            </div>

            <span className="ml-1 font-mono text-xs text-secondary">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleSpeed}
              title="Playback speed"
              className="rounded-md border border-border-strong bg-surface/80 px-2 py-0.5 text-xs font-bold text-secondary transition hover:border-accent hover:text-accent-soft-fg"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              className="rounded-lg p-1.5 text-secondary transition hover:bg-surface-hover/60 hover:text-foreground"
            >
              {isFullscreen ? (
                <CornersInIcon size={18} weight="bold" />
              ) : (
                <CornersOutIcon size={18} weight="bold" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
