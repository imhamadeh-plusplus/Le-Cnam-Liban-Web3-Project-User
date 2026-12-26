import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { VideoCard } from "@/components/Video-card";
import { prisma } from "@/lib/prisma";
import { INPUT_LIMITS, PUBLIC_USER_SELECT } from "@/lib/validation";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim().slice(0, INPUT_LIMITS.SEARCH_QUERY_MAX);

  if (!query) {
    return (
      <main className="flex-1 p-6">
        <div className="rounded-xl border border-dashed border-border-subtle py-20 text-center">
          <p className="text-sm font-medium text-muted">
            Type a keyword in the search bar above to find videos or channels.
          </p>
        </div>
      </main>
    );
  }

  const normalizedTag = query.toLowerCase().replace(/^#+/, "");

  const [videos, channels] = await Promise.all([
    prisma.video.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { category: { contains: query, mode: "insensitive" } },
          ...(normalizedTag ? [{ tags: { has: normalizedTag } }] : []),
          { user: { name: { contains: query, mode: "insensitive" } } },
          { user: { username: { contains: query, mode: "insensitive" } } },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: { user: { select: PUBLIC_USER_SELECT } },
      take: 36,
    }),
    prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { username: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        _count: { select: { videos: true } },
      },
      take: 6,
    }),
  ]);

  const hasResults = videos.length > 0 || channels.length > 0;

  return (
    <main className="flex-1 space-y-8 p-6">
      <div className="border-b border-border-subtle pb-4">
        <h1 className="text-lg font-bold text-foreground">
          Results for{" "}
          <span className="text-accent-soft-fg">&ldquo;{query}&rdquo;</span>
        </h1>
        <p className="mt-1 text-xs text-muted">
          {channels.length} {channels.length === 1 ? "channel" : "channels"}{" "}
          &bull; {videos.length} {videos.length === 1 ? "video" : "videos"}
        </p>
      </div>

      {!hasResults ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle py-20 text-center">
          <MagnifyingGlassIcon size={28} className="mb-3 text-muted" />
          <p className="text-base font-semibold text-secondary">
            No matches found
          </p>
          <p className="mt-1 text-xs text-muted">
            Try searching for a different video title, tag, or channel name.
          </p>
        </div>
      ) : (
        <>
          {channels.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold text-secondary">
                Channels
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {channels.map((channel) => (
                  <Link
                    key={channel.id}
                    href={channel.username ? `/@${channel.username}` : "/"}
                    className="flex items-center gap-3.5 rounded-xl border border-border-subtle bg-surface p-4 transition-colors hover:border-border-strong"
                  >
                    {channel.image ? (
                      <Image
                        src={channel.image}
                        alt={channel.name}
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-full border border-border-subtle object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-accent-ink">
                        {channel.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">
                        {channel.name}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {channel.username ? `@${channel.username} • ` : ""}
                        {channel._count.videos}{" "}
                        {channel._count.videos === 1 ? "video" : "videos"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold text-secondary">Videos</h2>
              <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Searching...</div>}
    >
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}
