/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  LockSimpleIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/Video-card";

interface SubscriptionsPageProps {
  searchParams: Promise<{ channel?: string }>;
}

async function SubscriptionsContent({ searchParams }: SubscriptionsPageProps) {
  const [{ channel: selectedUsername }, session] = await Promise.all([
    searchParams,
    auth.api.getSession({ headers: await headers() }),
  ]);

  if (!session) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-emerald-400">
            <LockSimpleIcon size={22} weight="bold" />
          </div>
          <h1 className="text-lg font-bold text-white">
            Sign in to view subscriptions
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Keep up with the latest uploads from channels you follow.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black transition-colors hover:bg-zinc-200"
            >
              Log In
            </Link>
            <Link
              href="/"
              className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              Browse feed
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const subscriptions = await prisma.subscription.findMany({
    where: { subscriberId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      channel: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          _count: { select: { videos: true, subscribers: true } },
        },
      },
    },
  });

  if (subscriptions.length === 0) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-dashed border-zinc-800 bg-zinc-950 p-10 text-center">
          <UsersThreeIcon
            size={32}
            weight="bold"
            className="mx-auto mb-3 text-zinc-600"
          />
          <h1 className="text-base font-bold text-zinc-200">
            No subscriptions yet
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500">
            Subscribe to creators from any video or channel page and their new
            uploads will appear here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-xs font-bold text-black transition-colors hover:bg-emerald-400"
          >
            <span>Explore videos</span>
            <ArrowRightIcon size={14} weight="bold" />
          </Link>
        </div>
      </main>
    );
  }

  const activeChannel = selectedUsername
    ? subscriptions.find(
        (s) =>
          s.channel.username?.toLowerCase() === selectedUsername.toLowerCase(),
      )?.channel
    : undefined;

  const targetChannelIds = activeChannel
    ? [activeChannel.id]
    : subscriptions.map((s) => s.channel.id);

  const videos = await prisma.video.findMany({
    where: { userId: { in: targetChannelIds } },
    orderBy: { createdAt: "desc" },
    include: { user: true },
  });

  return (
    <main className="flex-1 p-6 space-y-6">
      {/* Subscribed Channels Filter Strip */}
      <div className="border-b border-zinc-800 pb-5">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-white">
            Subscriptions{" "}
            <span className="text-sm font-normal text-zinc-500">
              ({subscriptions.length})
            </span>
          </h1>
          {activeChannel?.username && (
            <Link
              href={`/@${activeChannel.username}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Visit @{activeChannel.username}
              <ArrowRightIcon size={13} weight="bold" />
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          <Link
            href="/subscriptions"
            className={
              !activeChannel
                ? "shrink-0 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-black"
                : "shrink-0 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-600"
            }
          >
            All ({subscriptions.length})
          </Link>

          {subscriptions.map(({ channel }) => {
            const isSelected = activeChannel?.id === channel.id;
            const href = channel.username
              ? `/subscriptions?channel=${encodeURIComponent(channel.username)}`
              : "/subscriptions";

            return (
              <Link
                key={channel.id}
                href={href}
                className={
                  isSelected
                    ? "flex shrink-0 items-center gap-2 rounded-full border border-emerald-500 bg-emerald-500/15 py-1 pl-1.5 pr-3.5 text-xs font-semibold text-emerald-300"
                    : "flex shrink-0 items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 py-1 pl-1.5 pr-3.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-600"
                }
              >
                {channel.image ? (
                  <Image
                    src={channel.image}
                    alt={channel.name}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-black">
                    {channel.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-32 truncate">{channel.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Video Feed */}
      {videos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 py-16 text-center">
          <p className="text-sm font-medium text-zinc-300">
            {activeChannel
              ? `${activeChannel.name} hasn't uploaded any videos yet.`
              : "Your subscribed channels haven't uploaded any videos yet."}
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
  );
}

export default function SubscriptionsPage({
  searchParams,
}: SubscriptionsPageProps) {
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
            <div className="p-6 text-sm text-zinc-400">
              Loading subscriptions...
            </div>
          }
        >
          <SubscriptionsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
