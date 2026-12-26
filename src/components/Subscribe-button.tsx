"use client";

import { CheckIcon, UserPlusIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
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
          ? "flex items-center gap-2 rounded-full border border-border-strong bg-surface px-5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover disabled:opacity-70"
          : "flex items-center gap-2 rounded-full bg-pill-active px-5 py-2 text-sm font-bold text-pill-active-fg transition-opacity hover:opacity-90 disabled:opacity-70"
      }
    >
      {optimistic.subscribed ? (
        <>
          <CheckIcon size={16} weight="bold" className="text-accent-soft-fg" />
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
              ? "ml-0.5 border-l border-border-subtle pl-2 text-xs text-muted"
              : "ml-0.5 border-l border-pill-active-fg/20 pl-2 text-xs text-pill-active-fg/75"
          }
        >
          {optimistic.count.toLocaleString()}
        </span>
      )}
    </button>
  );
}
