/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { EditProfileForm } from "@/components/Edit-profile-form";
import { VideoCard } from "@/components/Video-card";
import { AvatarUploader, BannerUploader } from "@/components/AvatarUploader";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { SubscribeButton } from "@/components/Subscribe-button";

async function HandleChannelContent({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const decoded = decodeURIComponent(handle);

  if (!decoded.startsWith("@")) {
    notFound();
  }

  const username = decoded.slice(1).toLowerCase();

  const [profileUser, session] = await Promise.all([
    prisma.user.findUnique({
      where: { username },
      include: {
        videos: { orderBy: { createdAt: "desc" } },
        _count: { select: { subscribers: true } },
      },
    }),
    auth.api.getSession({
      headers: await headers(),
    }),
  ]);

  if (!profileUser) {
    notFound();
  }

  const isOwner = session?.user.id === profileUser.id;

  const existingSub =
    session && !isOwner
      ? await prisma.subscription.findUnique({
          where: {
            subscriberId_channelId: {
              subscriberId: session.user.id,
              channelId: profileUser.id,
            },
          },
          select: { id: true },
        })
      : null;

  const isSubscribed = Boolean(existingSub);

  return (
    <main className="flex-1">
      <BannerUploader
        currentBanner={profileUser.banner}
        name={profileUser.name}
        isOwner={isOwner}
      />

      <div className="mx-auto max-w-6xl px-6 pb-6 border-b border-zinc-800">
        <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative z-10 -mt-16 shrink-0">
              <AvatarUploader
                currentImage={profileUser.image}
                name={profileUser.name}
                isOwner={isOwner}
              />
            </div>

            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {profileUser.name}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-400">
                @{profileUser.username} •{" "}
                {profileUser._count.subscribers.toLocaleString()}{" "}
                {profileUser._count.subscribers === 1
                  ? "subscriber"
                  : "subscribers"}{" "}
                • {profileUser.videos.length}{" "}
                {profileUser.videos.length === 1 ? "video" : "videos"} • Joined{" "}
                {profileUser.createdAt.toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isOwner ? (
              <>
                <EditProfileForm
                  initialName={profileUser.name}
                  initialBio={profileUser.bio}
                />
                <Link
                  href="/upload"
                  className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:bg-zinc-200 transition-colors"
                >
                  <PlusIcon size={16} weight="bold" />
                  <span>Upload</span>
                </Link>
              </>
            ) : (
              <SubscribeButton
                channelId={profileUser.id}
                initialSubscribed={isSubscribed}
                initialCount={profileUser._count.subscribers}
                isLoggedIn={Boolean(session)}
              />
            )}
          </div>
        </div>

        {profileUser.bio && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300">
            {profileUser.bio}
          </p>
        )}
      </div>

      <div className="mx-auto max-w-6xl p-6">
        <h2 className="mb-5 text-base font-bold text-white">Videos</h2>

        {profileUser.videos.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center">
            <p className="text-sm text-zinc-400">
              {isOwner
                ? "You haven't uploaded any videos yet."
                : `${profileUser.name} hasn't uploaded any videos yet.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {profileUser.videos.map((video) => (
              <VideoCard
                key={video.id}
                video={{ ...video, user: profileUser }}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function HandleChannelPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <div className="flex min-h-screen w-full bg-black text-zinc-100 font-sans">
      <Suspense
        fallback={
          <aside className="w-64 shrink-0 border-r border-zinc-800 bg-black h-screen" />
        }
      >
        <Sidebar />
      </Suspense>

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar />
        <Suspense
          fallback={
            <div className="p-6 text-sm text-zinc-400">Loading channel...</div>
          }
        >
          <HandleChannelContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
