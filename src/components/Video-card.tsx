/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import Image from "next/image";
import Link from "next/link";
import {
  DotsThreeVerticalIcon,
  PlayIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Prisma } from "@/generated/prisma/client";

export type VideoWithUser = Prisma.VideoGetPayload<{
  include: { user: true };
}>;

export function VideoCard({ video }: { video: VideoWithUser }) {
  const channelName = video.user.name;
  const uploadedAt = new Date(video.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link href={`/watch/${video.id}`} className="group flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 flex items-center justify-center transition-colors group-hover:border-zinc-600">
        {video.thumbnailUrl ? (
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <video
            src={video.videoUrl}
            preload="metadata"
            muted
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
          <PlayIcon size={20} weight="fill" />
        </div>
      </div>

      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3 min-w-0">
          {video.user.image ? (
            <Image
              src={video.user.image}
              alt={channelName}
              width={36}
              height={36}
              className="mt-0.5 h-9 w-9 shrink-0 rounded-full border border-zinc-800 object-cover"
            />
          ) : (
            <span className="mt-0.5 h-9 w-9 shrink-0 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-black">
              {channelName.charAt(0).toUpperCase()}
            </span>
          )}

          <div className="flex flex-col min-w-0">
            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-zinc-100 group-hover:text-emerald-400 transition-colors">
              {video.title}
            </h3>
            <p className="mt-1 text-xs text-zinc-400">{channelName}</p>
            <p className="text-xs text-zinc-500">{uploadedAt}</p>
          </div>
        </div>

        <span className="text-zinc-500 hover:text-zinc-200 p-1">
          <DotsThreeVerticalIcon size={18} weight="bold" />
        </span>
      </div>
    </Link>
  );
}
