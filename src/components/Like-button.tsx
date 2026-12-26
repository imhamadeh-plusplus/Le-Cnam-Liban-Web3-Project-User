"use client";

import { ThumbsDownIcon, ThumbsUpIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  setVideoReactionAction,
  type VideoReaction,
} from "@/actions/interactions";

interface LikeButtonProps {
  videoId: string;
  initialReaction: VideoReaction;
  initialLikeCount: number;
  initialDislikeCount: number;
  isLoggedIn: boolean;
}

export function LikeButton({
  videoId,
  initialReaction,
  initialLikeCount,
  initialDislikeCount,
  isLoggedIn,
}: LikeButtonProps) {
  const router = useRouter();
  const [reaction, setReaction] = useState<VideoReaction>(initialReaction);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [dislikeCount, setDislikeCount] = useState(initialDislikeCount);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setReaction(initialReaction);
    setLikeCount(initialLikeCount);
    setDislikeCount(initialDislikeCount);
  }, [initialReaction, initialLikeCount, initialDislikeCount]);

  function handleReact(target: "like" | "dislike") {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    const prevReaction = reaction;
    const prevLikes = likeCount;
    const prevDislikes = dislikeCount;

    const nextReaction: VideoReaction = prevReaction === target ? null : target;

    let nextLikes = prevLikes;
    let nextDislikes = prevDislikes;
    if (prevReaction === "like") nextLikes = Math.max(0, nextLikes - 1);
    if (prevReaction === "dislike") {
      nextDislikes = Math.max(0, nextDislikes - 1);
    }
    if (nextReaction === "like") nextLikes += 1;
    if (nextReaction === "dislike") nextDislikes += 1;

    setReaction(nextReaction);
    setLikeCount(nextLikes);
    setDislikeCount(nextDislikes);

    startTransition(async () => {
      const res = await setVideoReactionAction(videoId, target);
      if ("error" in res) {
        setReaction(prevReaction);
        setLikeCount(prevLikes);
        setDislikeCount(prevDislikes);
        if (res.error === "UNAUTHENTICATED") {
          router.push("/login");
        }
        return;
      }
      setReaction(res.reaction);
      setLikeCount(res.likeCount);
      setDislikeCount(res.dislikeCount);
    });
  }

  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border border-border-subtle bg-surface">
      <button
        type="button"
        onClick={() => handleReact("like")}
        disabled={isPending}
        aria-label="Like video"
        aria-pressed={reaction === "like"}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold transition-colors ${
          reaction === "like"
            ? "bg-accent-soft text-accent-soft-fg"
            : "text-secondary hover:bg-surface-hover"
        }`}
      >
        <ThumbsUpIcon
          size={16}
          weight={reaction === "like" ? "fill" : "regular"}
        />
        <span>{likeCount.toLocaleString()}</span>
      </button>

      <div className="h-4 w-px bg-border-strong" />

      <button
        type="button"
        onClick={() => handleReact("dislike")}
        disabled={isPending}
        aria-label="Dislike video"
        aria-pressed={reaction === "dislike"}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold transition-colors ${
          reaction === "dislike"
            ? "bg-red-500/15 text-red-400"
            : "text-muted hover:bg-surface-hover"
        }`}
      >
        <ThumbsDownIcon
          size={16}
          weight={reaction === "dislike" ? "fill" : "regular"}
        />
        <span>{dislikeCount > 0 ? dislikeCount.toLocaleString() : ""}</span>
      </button>
    </div>
  );
}
