/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/Video-card";
import { prisma } from "@/lib/prisma";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

async function SearchResults({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();

  if (!query) {
    return (
      <main className="flex-1 p-6">
        <div className="rounded-xl border border-dashed border-zinc-800 py-20 text-center">
          <p className="text-sm font-medium text-zinc-400">
            Type a keyword in the search bar above to find videos or channels.
          </p>
        </div>
      </main>
    );
  }

  const [videos, channels] = await Promise.all([
    prisma.video.findMany({
      where: {
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { user: { name: { contains: query, mode: "insensitive" } } },
          { user: { username: { contains: query, mode: "insensitive" } } },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: { user: true },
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
    <main className="flex-1 p-6 space-y-8">
      <div className="border-b border-zinc-800 pb-4">
        <h1 className="text-lg font-bold text-zinc-100">
          Results for{" "}
          <span className="text-emerald-400">&ldquo;{query}&rdquo;</span>
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          {channels.length} {channels.length === 1 ? "channel" : "channels"} •{" "}
          {videos.length} {videos.length === 1 ? "video" : "videos"}
        </p>
      </div>

      {!hasResults ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-20 text-center">
          <MagnifyingGlassIcon size={28} className="mb-3 text-zinc-600" />
          <p className="text-base font-semibold text-zinc-300">
            No matches found
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Try searching for a different video title or channel name.
          </p>
        </div>
      ) : (
        <>
          {channels.length > 0 && (
            <section>
              <h2 className="mb-4 text-sm font-bold text-zinc-300">Channels</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {channels.map((channel) => (
                  <Link
                    key={channel.id}
                    href={channel.username ? `/@${channel.username}` : "/"}
                    className="flex items-center gap-3.5 rounded-xl border border-zinc-800 bg-zinc-950 p-4 transition-colors hover:border-zinc-600"
                  >
                    {channel.image ? (
                      <Image
                        src={channel.image}
                        alt={channel.name}
                        width={48}
                        height={48}
                        className="h-12 w-12 shrink-0 rounded-full border border-zinc-800 object-cover"
                      />
                    ) : (
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-base font-bold text-black">
                        {channel.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-zinc-100">
                        {channel.name}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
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
              <h2 className="mb-4 text-sm font-bold text-zinc-300">Videos</h2>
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
            <div className="p-6 text-sm text-zinc-400">Searching...</div>
          }
        >
          <SearchResults searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
