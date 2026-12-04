/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
/** biome-ignore-all lint/a11y/useKeyWithClickEvents: <ignoring extension> */
/** biome-ignore-all lint/performance/noImgElement: <ignoring extension> */
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash, Play, Check, X } from "@phosphor-icons/react";
import { deleteVideo } from "@/actions/video";

interface StudioVideo {
  id: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  createdAt: Date;
}

export function StudioVideoRow({ video }: { video: StudioVideo }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleRowClick = () => {
    router.push(`/watch/${video.id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    startTransition(async () => {
      await deleteVideo(video.id);
    });
  };

  return (
    <tr
      onClick={handleRowClick}
      className="cursor-pointer transition hover:bg-zinc-900/60"
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-zinc-600">
                <Play size={20} weight="fill" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="line-clamp-1 font-medium text-zinc-100 group-hover:text-emerald-400">
              {video.title}
            </p>
            <p className="line-clamp-1 text-xs text-zinc-500">
              {video.description || "No description"}
            </p>
          </div>
        </div>
      </td>

      <td className="hidden px-4 py-3 text-xs text-zinc-400 sm:table-cell">
        {new Date(video.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </td>

      <td
        onClick={(e) => e.stopPropagation()}
        className="px-4 py-3 text-right"
      >
        {confirming ? (
          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">
              Delete video?
            </span>
            <button
              type="button"
              disabled={isPending}
              onClick={handleDelete}
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
            >
              <Check size={14} weight="bold" />
              {isPending ? "Deleting..." : "Yes"}
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={(e) => {
                e.stopPropagation();
                setConfirming(false);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
            >
              <X size={14} weight="bold" />
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setConfirming(true);
            }}
            title="Delete video"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10"
          >
            <Trash size={15} />
            Delete
          </button>
        )}
      </td>
    </tr>
  );
}