import { ThumbsUpIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT } from "@/lib/validation";

async function LikedFeed() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const likedRecords = await prisma.videoLike.findMany({
    where: { userId: session.user.id, isDislike: false },
    orderBy: { createdAt: "desc" },
    include: {
      video: {
        include: { user: { select: PUBLIC_USER_SELECT } },
      },
    },
    take: 48,
  });

  const videos = likedRecords.map((record) => record.video);

  return (
    <>
      <div className="border-b border-border-subtle bg-canvas px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/30 bg-accent-soft text-accent-soft-fg">
              <ThumbsUpIcon size={18} weight="fill" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Liked Videos
              </h1>
              <p className="text-xs text-muted">
                Videos you&apos;ve liked ({videos.length})
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 p-6">
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle py-20 text-center">
            <p className="text-base font-semibold text-secondary">
              No liked videos yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Videos you like while watching will show up here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function LikedPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted">Loading liked videos...</div>
      }
    >
      <LikedFeed />
    </Suspense>
  );
}
