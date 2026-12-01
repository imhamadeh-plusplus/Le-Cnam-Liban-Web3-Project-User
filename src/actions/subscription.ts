/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ToggleSubscriptionResult =
  | { subscribed: boolean; subscriberCount: number }
  | { error: "UNAUTHENTICATED" | "SELF_SUBSCRIBE" | "NOT_FOUND" | "UNKNOWN" };

export async function toggleSubscriptionAction(
  channelId: string,
): Promise<ToggleSubscriptionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "UNAUTHENTICATED" };
  }

  if (session.user.id === channelId) {
    return { error: "SELF_SUBSCRIBE" };
  }

  const channel = await prisma.user.findUnique({
    where: { id: channelId },
    select: { id: true, username: true },
  });

  if (!channel) {
    return { error: "NOT_FOUND" };
  }

  const key = {
    subscriberId: session.user.id,
    channelId: channel.id,
  };

  try {
    const existing = await prisma.subscription.findUnique({
      where: { subscriberId_channelId: key },
      select: { id: true },
    });

    let subscribed: boolean;

    if (existing) {
      await prisma.subscription.delete({
        where: { subscriberId_channelId: key },
      });
      subscribed = false;
    } else {
      await prisma.subscription.create({
        data: key,
      });
      subscribed = true;
    }

    const subscriberCount = await prisma.subscription.count({
      where: { channelId: channel.id },
    });

    if (channel.username) {
      revalidatePath(`/@${channel.username}`);
    }
    revalidatePath("/subscriptions");

    return { subscribed, subscriberCount };
  } catch {
    return { error: "UNKNOWN" };
  }
}
