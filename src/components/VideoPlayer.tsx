"use client";

import { useEffect, useRef } from "react";

interface VideoPlayerProps {
  src: string;
  poster?: string | null;
  autoPlay?: boolean;
}

export function VideoPlayer({
  src,
  poster,
  autoPlay = true,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playedSrcRef = useRef<string | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (autoPlay && playedSrcRef.current !== src) {
      playedSrcRef.current = src;
      video.play().catch(() => {});
    }

    return () => {
      video.pause();
      playedSrcRef.current = null;
    };
  }, [src, autoPlay]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster ?? undefined}
      controls
      playsInline
      className="h-full w-full object-contain"
    >
      <track kind="captions" />
    </video>
  );
}
