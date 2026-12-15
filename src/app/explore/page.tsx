import { CompassIcon, FlameIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { VideoCard } from "@/components/Video-card";
import { VIDEO_CATEGORIES } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT } from "@/lib/validation";

async function ExploreContent() {
  await connection();

  const videos = await prisma.video.findMany({
    orderBy: [{ views: "desc" }, { createdAt: "desc" }],
    include: { user: { select: PUBLIC_USER_SELECT } },
    take: 30,
  });

  const tagCounts = new Map<string, number>();
  for (const v of videos) {
    for (const tag of v.tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }
  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 14);

  return (
    <main className="flex-1 space-y-8 p-6">
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
          <CompassIcon size={18} weight="fill" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-zinc-100">Explore Watchly</h1>
          <p className="text-xs text-zinc-400">
            Browse by category, trending tags, and top watched videos
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-400">
          Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {VIDEO_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/?category=${encodeURIComponent(cat)}`}
              className="rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-emerald-500/50 hover:text-emerald-400"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {topTags.length > 0 && (
        <section>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-400">
            Popular Tags
          </h2>
          <div className="flex flex-wrap gap-2">
            {topTags.map(([tag, count]) => (
              <Link
                key={tag}
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-emerald-400 transition hover:border-emerald-500"
              >
                #{tag} <span className="text-zinc-500">({count})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center gap-2">
          <FlameIcon size={18} weight="fill" className="text-emerald-400" />
          <h2 className="text-sm font-bold text-zinc-100">Trending Videos</h2>
        </div>

        {videos.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-800 py-16 text-center text-xs text-zinc-500">
            No videos uploaded yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-zinc-400">Loading explore...</div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
