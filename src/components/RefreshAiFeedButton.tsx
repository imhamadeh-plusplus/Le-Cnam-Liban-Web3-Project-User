"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { refreshAiFeedAction } from "@/actions/ai";

export function RefreshAiFeedButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleRefresh() {
    if (isPending || cooldown > 0) return;
    setFeedback(null);

    startTransition(async () => {
      const res = await refreshAiFeedAction();
      if ("error" in res) {
        setFeedback(res.error);
        return;
      }

      if (res.cooldownSeconds && res.cooldownSeconds > 0) {
        setCooldown(res.cooldownSeconds);
      } else if (res.source === "cached-gemini") {
        setFeedback("Up to date");
      } else {
        setFeedback("Feed refreshed");
      }

      router.refresh();
    });
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleRefresh}
        disabled={isPending || cooldown > 0}
        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-50"
      >
        <ArrowsClockwiseIcon
          size={13}
          weight="bold"
          className={isPending ? "animate-spin" : ""}
        />
        <span>{isPending ? "Ranking..." : "Refresh AI Feed"}</span>
      </button>
      {cooldown > 0 ? (
        <span className="text-[11px] text-zinc-400">
          Up to date (wait {cooldown}s)
        </span>
      ) : (
        feedback && (
          <span className="text-[11px] text-zinc-400">{feedback}</span>
        )
      )}
    </div>
  );
}
