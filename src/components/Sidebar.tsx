/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SidebarClient, type SidebarChannel } from "./Sidebar-client";

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

async function SidebarServer({ username }: { username?: string | null }) {
  await connection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <SidebarClient
        username={username}
        subscriptions={[]}
        isLoggedIn={false}
        isAdmin={false}
      />
    );
  }

  const [dbUser, rawSubs] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { username: true, role: true },
    }),
    prisma.subscription.findMany({
      where: { subscriberId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        channel: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            videos: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { createdAt: true },
            },
          },
        },
      },
    }),
  ]);

  const now = Date.now();
  const subscriptions: SidebarChannel[] = rawSubs.map(({ channel }) => {
    const latestUpload = channel.videos[0]?.createdAt;
    const hasNew = latestUpload
      ? now - new Date(latestUpload).getTime() < THREE_DAYS_MS
      : false;

    return {
      id: channel.id,
      name: channel.name,
      username: channel.username,
      image: channel.image,
      hasNew,
    };
  });

  return (
    <SidebarClient
      username={dbUser?.username || username}
      subscriptions={subscriptions}
      isLoggedIn={true}
      isAdmin={dbUser?.role === "ADMIN"}
    />
  );
}

export function Sidebar({ username }: { username?: string | null }) {
  return (
    <Suspense
      fallback={
        <SidebarClient
          username={username}
          subscriptions={[]}
          isLoggedIn={false}
          isAdmin={false}
        />
      }
    >
      <SidebarServer username={username} />
    </Suspense>
  );
}
