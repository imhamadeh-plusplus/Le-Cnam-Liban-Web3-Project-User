/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/Video-card";
import { SubscribeButton } from "@/components/Subscribe-button";
import { VideoPlayer } from "@/components/VideoPlayer";
import { LikeButton } from "@/components/Like-button";
import { CommentsSection, CommentItem } from "@/components/Comments-section";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

async function WatchContent({ params }: WatchPageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const currentUserId = session?.user?.id ?? null;

  const [video, relatedVideos, rawComments] = await Promise.all([
    prisma.video.findUnique({
      where: { id },
      include: {
        user: {
          include: { _count: { select: { subscribers: true } } },
        },
        _count: { select: { likes: true } },
      },
    }),
    prisma.video.findMany({
      where: { id: { not: id } },
      orderBy: { createdAt: "desc" },
      include: { user: true },
    }),
    prisma.comment.findMany({
      where: { videoId: id, parentId: null },
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, username: true, image: true },
        },
        _count: { select: { likes: true } },
        likes: currentUserId
          ? { where: { userId: currentUserId }, select: { id: true } }
          : false,
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            user: {
              select: { id: true, name: true, username: true, image: true },
            },
            _count: { select: { likes: true } },
            likes: currentUserId
              ? { where: { userId: currentUserId }, select: { id: true } }
              : false,
          },
        },
      },
    }),
  ]);

  if (!video) {
    notFound();
  }

  const isOwner = currentUserId === video.userId;

  const [existingSub, existingVideoLike] = await Promise.all([
    currentUserId && !isOwner
      ? prisma.subscription.findUnique({
          where: {
            subscriberId_channelId: {
              subscriberId: currentUserId,
              channelId: video.userId,
            },
          },
          select: { id: true },
        })
      : null,
    currentUserId
      ? prisma.videoLike.findUnique({
          where: {
            userId_videoId: {
              userId: currentUserId,
              videoId: video.id,
            },
          },
          select: { id: true },
        })
      : null,
  ]);

  const formattedComments: CommentItem[] = rawComments.map((c) => ({
    id: c.id,
    content: c.content,
    createdAt: new Date(c.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    user: c.user,
    likeCount: c._count.likes,
    likedByMe: Array.isArray(c.likes) && c.likes.length > 0,
    replies: c.replies.map((r) => ({
      id: r.id,
      content: r.content,
      createdAt: new Date(r.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      user: r.user,
      likeCount: r._count.likes,
      likedByMe: Array.isArray(r.likes) && r.likes.length > 0,
    })),
  }));

  const channelHref = video.user.username ? `/@${video.user.username}` : "/";
  const subCount = video.user._count.subscribers;
  const uploadedAt = new Date(video.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <main className="mx-auto w-full max-w-[1600px] flex-1 px-6 py-5">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-emerald-400"
        >
          <ArrowLeftIcon size={16} weight="bold" />
          Back to feed
        </Link>
      </div>

      {/* Desktop: Left column = Main Video + Details + Comments, Right column = Suggested/All Videos */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_310px] items-start">
        {/* Left Column: Main Video Player, Channel, Description, Likes & Comments */}
        <div className="min-w-0 w-full">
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
              <div className="flex flex-wrap items-center gap-4">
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

              <div className="flex items-center gap-3">
                <LikeButton
                  videoId={video.id}
                  initialLiked={Boolean(existingVideoLike)}
                  initialCount={video._count.likes}
                  isLoggedIn={Boolean(session)}
                />
                <span className="text-xs text-zinc-500">{uploadedAt}</span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
              <p className="text-xs font-semibold text-zinc-400">Description</p>
              <p className="mt-1.5 whitespace-pre-line text-sm text-zinc-300">
                {video.description || "No description provided."}
              </p>
            </div>

            <CommentsSection
              videoId={video.id}
              comments={formattedComments}
              currentUserId={currentUserId}
            />
          </div>
        </div>

        {/* Right Column: Suggested / All Videos */}
        <aside className="min-w-0 w-full">
          <h2 className="mb-4 text-sm font-bold text-zinc-200">
            All Videos ({relatedVideos.length})
          </h2>

          {relatedVideos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-500">
              No other videos uploaded yet.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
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