/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ThumbsUp } from "@phosphor-icons/react/dist/ssr";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function LikedFeed() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const likedRecords = await prisma.videoLike.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      video: {
        include: { user: true },
      },
    },
  });

  const videos = likedRecords.map((record) => record.video);

  return (
    <>
      <div className="border-b border-zinc-800 bg-black px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ThumbsUp size={18} weight="fill" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-100">Liked Videos</h1>
              <p className="text-xs text-zinc-400">
                Videos you&apos;ve liked ({videos.length})
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 p-6">
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-20 text-center">
            <p className="text-base font-semibold text-zinc-300">
              No liked videos yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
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
        <div className="p-6 text-sm text-zinc-400">
          Loading liked videos...
        </div>
      }
    >
      <LikedFeed />
    </Suspense>
  );
}