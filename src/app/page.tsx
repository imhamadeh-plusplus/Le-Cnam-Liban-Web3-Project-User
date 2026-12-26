/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { PlusIcon, SparkleIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { RefreshAiFeedButton } from "@/components/RefreshAiFeedButton";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { VIDEO_CATEGORIES } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { getRecommendedFeed, type RankedFeedItem } from "@/lib/recommendations";
import { PUBLIC_USER_SELECT } from "@/lib/validation";
import { LoginPromptModal } from "@/components/LoginPromptModal";

interface HomePageProps {
  searchParams: Promise<{
    category?: string;
    tag?: string;
    sort?: string;
  }>;
}

async function HomeFeed({ searchParams }: HomePageProps) {
  await connection();

  const [{ category, tag, sort }, session] = await Promise.all([
    searchParams,
    auth.api.getSession({ headers: await headers() }),
  ]);

  const activeCategory = category || "All";
  const activeTag = tag?.trim().toLowerCase() || "";
  const activeSort =
    sort === "latest" || sort === "trending" ? sort : "recommended";

  const whereClause = {
    ...(activeCategory !== "All" ? { category: activeCategory } : {}),
    ...(activeTag ? { tags: { has: activeTag } } : {}),
  };

  let feedItems: RankedFeedItem[] = [];
  let aiSource: "gemini" | "cached-gemini" | "algorithm" | null = null;

  if (activeSort === "recommended") {
    const rec = await getRecommendedFeed({
      userId: session?.user?.id ?? null,
      category: activeCategory,
      tag: activeTag || undefined,
    });
    feedItems = rec.items;
    aiSource = rec.source;
  } else {
    const videos = await prisma.video.findMany({
      where: whereClause,
      orderBy:
        activeSort === "trending"
          ? [{ views: "desc" }, { createdAt: "desc" }]
          : [{ createdAt: "desc" }],
      include: { user: { select: PUBLIC_USER_SELECT } },
      take: 40,
    });
    feedItems = videos.map((video) => ({ video }));
  }

  const buildHref = (params: {
    category?: string;
    sort?: string;
    tag?: string;
  }) => {
    const qs = new URLSearchParams();
    const nextCat = params.category ?? activeCategory;
    const nextSort = params.sort ?? activeSort;
    const nextTag = params.tag !== undefined ? params.tag : activeTag;

    if (nextCat && nextCat !== "All") qs.set("category", nextCat);
    if (nextSort && nextSort !== "recommended") qs.set("sort", nextSort);
    if (nextTag) qs.set("tag", nextTag);

    const queryString = qs.toString();
    return queryString ? `/?${queryString}` : "/";
  };

  return (
    <>
      <div className="space-y-3 border-b border-border-subtle bg-canvas px-6 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link
              href={buildHref({ sort: "recommended" })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeSort === "recommended"
                  ? "bg-pill-active text-pill-active-fg"
                  : "border border-border-subtle bg-surface text-secondary hover:border-border-strong"
              }`}
            >
              <SparkleIcon size={13} weight="fill" />
              <span>For You</span>
            </Link>

            <Link
              href={buildHref({ sort: "latest" })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeSort === "latest"
                  ? "bg-pill-active text-pill-active-fg"
                  : "border border-border-subtle bg-surface text-secondary hover:border-border-strong"
              }`}
            >
              Latest
            </Link>

            <Link
              href={buildHref({ sort: "trending" })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeSort === "trending"
                  ? "bg-pill-active text-pill-active-fg"
                  : "border border-border-subtle bg-surface text-secondary hover:border-border-strong"
              }`}
            >
              Trending
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            {activeSort === "recommended" && session?.user && (
              <>
                <span className="hidden text-[11px] text-muted sm:inline">
                  {aiSource === "gemini" || aiSource === "cached-gemini"
                    ? "Ranked by Gemini AI"
                    : "Personalized Feed"}
                </span>
                <RefreshAiFeedButton />
              </>
            )}
            <Link
              href={session?.user ? "/upload" : "/login"}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-accent-ink transition hover:bg-accent-hover"
            >
              {session?.user ? (
                <>
                  <PlusIcon size={15} weight="bold" className="shrink-0" />
                  <span>Upload Video</span>
                </>
              ) : (
                "Sign in to upload"
              )}
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {["All", ...VIDEO_CATEGORIES].map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <Link
                key={cat}
                href={buildHref({ category: cat, tag: "" })}
                className={
                  isSelected
                    ? "shrink-0 rounded-full border border-accent bg-accent-soft px-3.5 py-1 text-xs font-semibold text-accent-soft-fg"
                    : "shrink-0 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-medium text-secondary transition hover:border-border-strong hover:text-foreground"
                }
              >
                {cat}
              </Link>
            );
          })}
        </div>

        {activeTag && (
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>
              Filtering by tag{" "}
              <strong className="text-accent-soft-fg">#{activeTag}</strong>
            </span>
            <Link
              href={buildHref({ tag: "" })}
              className="rounded-full border border-border-strong px-2 py-0.5 text-[11px] text-secondary hover:text-foreground"
            >
              Clear tag
            </Link>
          </div>
        )}
      </div>

      <main className="flex-1 p-6">
        <LoginPromptModal isLoggedIn={Boolean(session)} />
        {feedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle py-20 text-center">
            <p className="text-base font-semibold text-secondary">
              No videos match this filter yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Try switching categories or uploading a new video.
            </p>
            {activeCategory !== "All" && (
              <Link
                href="/"
                className="mt-4 rounded-full border border-border-strong px-4 py-1.5 text-xs font-semibold text-foreground hover:bg-surface"
              >
                Reset filters
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {feedItems.map(({ video, reason }, index) => (
              <VideoCard
                key={video.id}
                video={video}
                priority={index < 3}
                aiReason={activeSort === "recommended" ? reason : undefined}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function Home({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted">
          Loading personalized feed...
        </div>
      }
    >
      <HomeFeed searchParams={searchParams} />
    </Suspense>
  );
}
