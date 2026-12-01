/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/Video-card";
import { SubscribeButton } from "@/components/Subscribe-button";
import { VideoPlayer } from "@/components/VideoPlayer";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

async function WatchContent({ params }: WatchPageProps) {
  const { id } = await params;

  const [video, relatedVideos, session] = await Promise.all([
    prisma.video.findUnique({
      where: { id },
      include: {
        user: {
          include: { _count: { select: { subscribers: true } } },
        },
      },
    }),
    prisma.video.findMany({
      where: { id: { not: id } },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { user: true },
    }),
    auth.api.getSession({
      headers: await headers(),
    }),
  ]);

  if (!video) {
    notFound();
  }

  const isOwner = session?.user?.id === video.userId;

  const existingSub =
    session && !isOwner
      ? await prisma.subscription.findUnique({
          where: {
            subscriberId_channelId: {
              subscriberId: session.user.id,
              channelId: video.userId,
            },
          },
          select: { id: true },
        })
      : null;

  const channelHref = video.user.username ? `/@${video.user.username}` : "/";
  const subCount = video.user._count.subscribers;
  const uploadedAt = new Date(video.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <main className="flex-1 p-6">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-emerald-400"
        >
          <ArrowLeftIcon size={16} weight="bold" />
          Back to feed
        </Link>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex-1 min-w-0">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <VideoPlayer
              key={video.id}
              src={video.videoUrl}
              poster={video.thumbnailUrl}
            />
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-xl font-bold leading-snug text-zinc-100">
                {video.title}
              </h1>
              {isOwner && (
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
                  Your Video
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-800 py-3.5">
              <div className="flex items-center gap-4">
                <Link
                  href={channelHref}
                  className="flex items-center gap-3 group"
                >
                  {video.user.image ? (
                    <Image
                      src={video.user.image}
                      alt={video.user.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-full border border-zinc-800 object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-black">
                      {video.user.name.charAt(0).toUpperCase()}
                    </span>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors">
                      {video.user.name}
                    </p>
                    <p className="text-xs text-zinc-400">
                      {subCount.toLocaleString()}{" "}
                      {subCount === 1 ? "subscriber" : "subscribers"}
                    </p>
                  </div>
                </Link>

                {!isOwner && (
                  <SubscribeButton
                    channelId={video.userId}
                    initialSubscribed={Boolean(existingSub)}
                    initialCount={subCount}
                    isLoggedIn={Boolean(session)}
                  />
                )}
              </div>

              <span className="text-xs text-zinc-500">{uploadedAt}</span>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs font-semibold text-zinc-400">Description</p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-zinc-300">
                {video.description || "No description provided."}
              </p>
            </div>
          </div>
        </div>

        <aside className="w-full shrink-0 lg:w-80 xl:w-96">
          <h2 className="mb-4 text-sm font-bold text-zinc-200">More Videos</h2>

          {relatedVideos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
              No other videos uploaded yet.
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {relatedVideos.map((item) => (
                <VideoCard key={item.id} video={item} />
              ))}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}

export default function WatchPage({ params }: WatchPageProps) {
  return (
    <div className="flex min-h-screen w-full bg-black text-zinc-100 font-sans">
      <Suspense
        fallback={
          <aside className="h-screen w-64 shrink-0 border-r border-zinc-800 bg-black" />
        }
      >
        <Sidebar />
      </Suspense>

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar />
        <Suspense
          fallback={
            <div className="p-6 text-sm text-zinc-400">Loading video...</div>
          }
        >
          <WatchContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
