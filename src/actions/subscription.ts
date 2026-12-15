"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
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
    const { subscribed, subscriberCount } = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.subscription.findUnique({
          where: { subscriberId_channelId: key },
          select: { id: true },
        });

        let nextSubscribed: boolean;

        if (existing) {
          await tx.subscription.delete({
            where: { subscriberId_channelId: key },
          });
          nextSubscribed = false;
        } else {
          await tx.subscription.create({
            data: key,
          });
          nextSubscribed = true;
        }

        const [count] = await Promise.all([
          tx.subscription.count({
            where: { channelId: channel.id },
          }),
          tx.aiFeedCache.deleteMany({
            where: { userId: session.user.id },
          }),
        ]);

        return { subscribed: nextSubscribed, subscriberCount: count };
      },
    );

    if (channel.username) {
      revalidatePath(`/@${channel.username}`);
    }
    revalidatePath("/subscriptions");
    revalidatePath("/", "layout");

    return { subscribed, subscriberCount };
  } catch (err) {
    console.error("[toggleSubscriptionAction] failed:", err);
    return { error: "UNKNOWN" };
  }
}
