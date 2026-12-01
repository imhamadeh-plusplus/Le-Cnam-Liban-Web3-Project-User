/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, UserPlusIcon } from "@phosphor-icons/react";
import { toggleSubscriptionAction } from "@/actions/subscription";

interface SubscribeButtonProps {
  channelId: string;
  initialSubscribed: boolean;
  initialCount: number;
  isLoggedIn: boolean;
  showCount?: boolean;
}

export function SubscribeButton({
  channelId,
  initialSubscribed,
  initialCount,
  isLoggedIn,
  showCount = false,
}: SubscribeButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [actual, setActual] = useState({
    subscribed: initialSubscribed,
    count: initialCount,
  });

  useEffect(() => {
    setActual({ subscribed: initialSubscribed, count: initialCount });
  }, [initialSubscribed, initialCount]);

  const [optimistic, setOptimistic] = useOptimistic(
    actual,
    (current, nextSubscribed: boolean) => ({
      subscribed: nextSubscribed,
      count: Math.max(0, current.count + (nextSubscribed ? 1 : -1)),
    }),
  );

  function handleClick() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    if (isPending) return;

    startTransition(async () => {
      const nextSubscribed = !actual.subscribed;
      setOptimistic(nextSubscribed);

      const res = await toggleSubscriptionAction(channelId);
      if ("error" in res) {
        if (res.error === "UNAUTHENTICATED") {
          router.push("/login");
        }
        return;
      }

      setActual({
        subscribed: res.subscribed,
        count: res.subscriberCount,
      });
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={
        optimistic.subscribed
          ? "flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-800 disabled:opacity-70"
          : "flex items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition-colors hover:bg-zinc-200 disabled:opacity-70"
      }
    >
      {optimistic.subscribed ? (
        <>
          <CheckIcon size={16} weight="bold" className="text-emerald-400" />
          <span>Subscribed</span>
        </>
      ) : (
        <>
          <UserPlusIcon size={16} weight="bold" />
          <span>Subscribe</span>
        </>
      )}

      {showCount && (
        <span
          className={
            optimistic.subscribed
              ? "ml-0.5 border-l border-zinc-700 pl-2 text-xs text-zinc-400"
              : "ml-0.5 border-l border-black/20 pl-2 text-xs text-black/70"
          }
        >
          {optimistic.count.toLocaleString()}
        </span>
      )}
    </button>
  );
}
