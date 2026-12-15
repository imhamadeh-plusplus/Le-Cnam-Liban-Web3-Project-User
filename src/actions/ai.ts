"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getRecommendedFeed } from "@/lib/recommendations";

export type RefreshAiFeedResult =
  | {
      success: true;
      source: "gemini" | "cached-gemini" | "algorithm";
      cooldownSeconds?: number;
    }
  | { error: string };

export async function refreshAiFeedAction(): Promise<RefreshAiFeedResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    return { error: "Sign in to personalize your AI feed." };
  }

  const result = await getRecommendedFeed({
    userId: session.user.id,
    forceRefresh: true,
  });

  if (result.aiUnavailable) {
    return { error: "Gemini AI is unavailable right now." };
  }

  revalidatePath("/");
  return {
    success: true,
    source: result.source,
    cooldownSeconds: result.cooldownSeconds,
  };
}
