/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ThumbsUpIcon } from "@phosphor-icons/react";
import { toggleVideoLikeAction } from "@/actions/interactions";

interface LikeButtonProps {
  videoId: string;
  initialLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
}

export function LikeButton({
  videoId,
  initialLiked,
  initialCount,
  isLoggedIn,
}: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    const prevLiked = liked;
    const prevCount = count;
    setLiked(!prevLiked);
    setCount(prevLiked ? prevCount - 1 : prevCount + 1);

    startTransition(async () => {
      const res = await toggleVideoLikeAction(videoId);
      if ("error" in res) {
        setLiked(prevLiked);
        setCount(prevCount);
        if (res.error === "UNAUTHENTICATED") {
          router.push("/login");
        }
        return;
      }
      setLiked(res.liked);
      setCount(res.likeCount);
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
        liked
          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/20"
          : "border-zinc-800 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
      }`}
    >
      <ThumbsUpIcon size={16} weight={liked ? "fill" : "regular"} />
      <span>{count.toLocaleString()}</span>
    </button>
  );
}