/** biome-ignore-all lint/performance/noImgElement: <ignoring-extension> */
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EditProfileForm } from "@/components/Edit-profile-form";
import { SubscribeButton } from "@/components/Subscribe-button";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT } from "@/lib/validation";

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
      select: {
        ...PUBLIC_USER_SELECT,
        bio: true,
        banner: true,
        createdAt: true,
        videos: {
          orderBy: { createdAt: "desc" },
          take: 40,
        },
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

  const handleUsername = profileUser.username ?? username;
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

  const publicChannelUser = {
    id: profileUser.id,
    name: profileUser.name,
    username: handleUsername,
    image: profileUser.image,
  };

  return (
    <main className="flex-1">
      {/* Clean Display Banner */}
      <div className="relative h-44 w-full overflow-hidden bg-zinc-900 sm:h-52">
        {profileUser.banner ? (
          <img
            src={profileUser.banner}
            alt={`${profileUser.name} banner`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-r from-zinc-900 via-zinc-800/40 to-zinc-900" />
        )}
      </div>

      <div className="mx-auto max-w-6xl border-b border-zinc-800 px-6 pb-6">
        <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            {/* Clean Display Avatar */}
            <div className="relative z-10 -mt-16 h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-black bg-emerald-500 sm:h-28 sm:w-28">
              {profileUser.image ? (
                <img
                  src={profileUser.image}
                  alt={profileUser.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl font-extrabold text-black">
                  {profileUser.name.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="min-w-0 pb-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                {profileUser.name}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-400">
                @{handleUsername} •{" "}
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

          <div className="flex shrink-0 items-center gap-3 pb-1">
            {isOwner ? (
              <EditProfileForm
                initialName={profileUser.name}
                initialBio={profileUser.bio}
                currentImage={profileUser.image}
                currentBanner={profileUser.banner}
              />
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
                video={{ ...video, user: publicChannelUser }}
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
    <Suspense
      fallback={
        <div className="p-6 text-sm text-zinc-400">Loading channel...</div>
      }
    >
      <HandleChannelContent params={params} />
    </Suspense>
  );
}
