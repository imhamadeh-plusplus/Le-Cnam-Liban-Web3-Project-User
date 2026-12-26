/** biome-ignore-all lint/style/noNonNullAssertion: <ignoring extension> */
"use client";

import { PlayIcon, SparkleIcon } from "@phosphor-icons/react/dist/ssr";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useCallback, useState } from "react";
import type { Prisma } from "@/generated/prisma/client";
import { formatViews } from "@/lib/categories";
import type { PUBLIC_USER_SELECT } from "@/lib/validation";

export type VideoWithUser = Prisma.VideoGetPayload<{
  include: { user: { select: typeof PUBLIC_USER_SELECT } };
}>;

function sampleThumbnailColor(src: string, onColor: (rgb: string) => void) {
  const img = new window.Image();
  img.crossOrigin = "anonymous";

  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      onColor(`rgb(${r}, ${g}, ${b})`);
    } catch {}
  };

  img.src = src;
}

export function VideoCard({
  video,
  aiReason,
  priority = false,
}: {
  video: VideoWithUser;
  aiReason?: string;
  priority?: boolean;
}) {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [ambientColor, setAmbientColor] = useState<string | null>(null);

  const channelName = video.user.name;
  const uploadedAt = new Date(video.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const showThumbImage = Boolean(video.thumbnailUrl) && !thumbFailed;

  const handleMouseEnter = useCallback(() => {
    if (!showThumbImage || ambientColor) return;
    sampleThumbnailColor(video.thumbnailUrl!, setAmbientColor);
  }, [ambientColor, showThumbImage, video.thumbnailUrl]);

  const cardStyle = {
    "--card-ambient": ambientColor ?? "var(--bg-surface-hover)",
  } as CSSProperties;

  return (
    <Link
      href={`/watch/${video.id}`}
      style={cardStyle}
      onMouseEnter={handleMouseEnter}
      className="group relative flex flex-col gap-3 rounded-2xl p-2 -m-2 transition-colors"
    >
      <div
        aria-hidden="true"
        style={{ backgroundColor: "var(--card-ambient)" }}
        className="pointer-events-none absolute -inset-1 -z-10 rounded-2xl opacity-0 blur-md transition-opacity duration-200 group-hover:opacity-25"
      />

      <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl border border-border-subtle bg-surface transition-colors group-hover:border-border-strong">
        {showThumbImage ? (
          <Image
            src={video.thumbnailUrl!}
            alt={video.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            onError={() => setThumbFailed(true)}
          />
        ) : (
          <video
            src={video.videoUrl}
            preload="metadata"
            muted
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <span className="absolute top-2 left-2 z-10 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-zinc-200 backdrop-blur-sm">
          {video.category}
        </span>

        <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
          <PlayIcon size={20} weight="fill" />
        </div>
      </div>

      <div className="flex min-w-0 items-start gap-3">
        {video.user.image && !avatarFailed ? (
          <Image
            src={video.user.image}
            alt={channelName}
            width={36}
            height={36}
            className="mt-0.5 h-9 w-9 shrink-0 rounded-full border border-border-subtle object-cover"
            onError={() => setAvatarFailed(true)}
          />
        ) : (
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-ink">
            {channelName.charAt(0).toUpperCase()}
          </span>
        )}

        <div className="flex min-w-0 flex-col">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground transition-colors group-hover:text-accent">
            {video.title}
          </h3>
          <p className="mt-1 text-xs text-secondary">{channelName}</p>
          <p className="text-xs text-muted">
            {formatViews(video.views)} {video.views === 1 ? "view" : "views"}{" "}
            &bull; {uploadedAt}
          </p>
          {aiReason && (
            <p className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full border border-accent/25 bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent-soft-fg">
              <SparkleIcon size={11} weight="fill" />
              <span className="line-clamp-1">{aiReason}</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
