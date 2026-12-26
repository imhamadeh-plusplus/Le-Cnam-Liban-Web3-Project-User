import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { VideoReaction } from "@/actions/interactions";
import {
  type CommentItem,
  CommentsSection,
} from "@/components/Comments-section";
import { LikeButton } from "@/components/Like-button";
import { SubscribeButton } from "@/components/Subscribe-button";
import { VideoCard } from "@/components/Video-card";
import { VideoPlayer } from "@/components/VideoPlayer";
import { auth } from "@/lib/auth";
import { formatViews } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT } from "@/lib/validation";

interface WatchPageProps {
  params: Promise<{ id: string }>;
}

async function WatchContent({ params }: WatchPageProps) {
  const { id } = await params;

  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const currentUserId = session?.user?.id ?? null;

  const [video, allOtherVideos, rawComments, likeCount, dislikeCount] =
    await Promise.all([
      prisma.video.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              ...PUBLIC_USER_SELECT,
              _count: { select: { subscribers: true } },
            },
          },
        },
      }),
      prisma.video.findMany({
        where: { id: { not: id } },
        orderBy: { createdAt: "desc" },
        include: { user: { select: PUBLIC_USER_SELECT } },
        take: 20,
      }),
      prisma.comment.findMany({
        where: { videoId: id, parentId: null },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          user: {
            select: PUBLIC_USER_SELECT,
          },
          _count: { select: { likes: true } },
          likes: currentUserId
            ? { where: { userId: currentUserId }, select: { id: true } }
            : false,
          replies: {
            orderBy: { createdAt: "asc" },
            take: 25,
            include: {
              user: {
                select: PUBLIC_USER_SELECT,
              },
              _count: { select: { likes: true } },
              likes: currentUserId
                ? { where: { userId: currentUserId }, select: { id: true } }
                : false,
            },
          },
        },
      }),
      prisma.videoLike.count({ where: { videoId: id, isDislike: false } }),
      prisma.videoLike.count({ where: { videoId: id, isDislike: true } }),
    ]);

  if (!video) {
    notFound();
  }

  const currentTagSet = new Set(video.tags.map((t) => t.toLowerCase()));
  const relatedVideos = [...allOtherVideos]
    .sort((a, b) => {
      const score = (v: typeof a) => {
        let s = 0;
        if (v.category === video.category) s += 5;
        for (const t of v.tags) {
          if (currentTagSet.has(t.toLowerCase())) s += 3;
        }
        s += Math.min(v.views / 100, 3);
        return s;
      };
      return score(b) - score(a);
    })
    .slice(0, 10);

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
          select: { isDislike: true },
        })
      : null,
  ]);

  const initialReaction: VideoReaction = existingVideoLike
    ? existingVideoLike.isDislike
      ? "dislike"
      : "like"
    : null;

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

  const publicAuthor = {
    id: video.user.id,
    name: video.user.name,
    username: video.user.username,
    image: video.user.image,
  };

  return (
    <main className="mx-auto w-full max-w-[1600px] flex-1 px-6 py-5">
      <div className="mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-accent-soft-fg"
        >
          <ArrowLeftIcon size={16} weight="bold" />
          Back to feed
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_310px] items-start">
        <div className="min-w-0 w-full">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border-subtle bg-surface">
            <VideoPlayer
              key={video.id}
              videoId={video.id}
              src={video.videoUrl}
              poster={video.thumbnailUrl}
            />
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <h1 className="text-xl font-bold leading-snug text-foreground">
                {video.title}
              </h1>
              {isOwner && (
                <Link
                  href="/studio"
                  className="rounded-full border border-accent/30 bg-accent-soft px-3 py-1 text-xs font-medium text-accent-soft-fg transition hover:opacity-90"
                >
                  Edit in Studio
                </Link>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-y border-border-subtle py-3.5">
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href={channelHref}
                  className="group flex items-center gap-3"
                >
                  {video.user.image ? (
                    <Image
                      src={video.user.image}
                      alt={video.user.name}
                      width={40}
                      height={40}
                      className="h-10 w-10 shrink-0 rounded-full border border-border-subtle object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-ink">
                      {video.user.name.charAt(0).toUpperCase()}
                    </span>
                  )}

                  <div>
                    <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-accent-soft-fg">
                      {video.user.name}
                    </p>
                    <p className="text-xs text-muted">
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
                  initialReaction={initialReaction}
                  initialLikeCount={likeCount}
                  initialDislikeCount={dislikeCount}
                  isLoggedIn={Boolean(session)}
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border-subtle bg-surface p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-secondary">
                <span>
                  {formatViews(video.views)}{" "}
                  {video.views === 1 ? "view" : "views"}
                </span>
                <span className="text-muted">&bull;</span>
                <span>{uploadedAt}</span>
                <span className="text-muted">&bull;</span>
                <Link
                  href={`/?category=${encodeURIComponent(video.category)}`}
                  className="rounded-full border border-border-strong bg-canvas px-2.5 py-0.5 text-[11px] text-accent-soft-fg hover:border-accent"
                >
                  {video.category}
                </Link>
              </div>

              <p className="mt-2.5 whitespace-pre-line text-sm text-secondary">
                {video.description || "No description provided."}
              </p>

              {video.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {video.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="rounded-full border border-border-subtle bg-canvas px-2.5 py-0.5 text-xs text-accent-soft-fg transition hover:border-accent/50"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <CommentsSection
              videoId={video.id}
              comments={formattedComments}
              currentUserId={currentUserId}
            />
          </div>
        </div>

        <aside className="min-w-0 w-full">
          <h2 className="mb-4 text-sm font-bold text-secondary">
            Up Next ({relatedVideos.length})
          </h2>

          {relatedVideos.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border-subtle p-6 text-center text-xs text-muted">
              No other videos uploaded yet.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {relatedVideos.map((item) => (
                <VideoCard
                  key={item.id}
                  video={{ ...item, user: item.user ?? publicAuthor }}
                />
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
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading video...</div>}
    >
      <WatchContent params={params} />
    </Suspense>
  );
}
