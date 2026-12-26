"use client";

import {
  CheckIcon,
  PencilSimpleIcon,
  PlayIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useEffect, useState, useTransition } from "react";
import { deleteVideo, updateVideo } from "@/actions/video";
import {
  formatViews,
  normalizeTags,
  VIDEO_CATEGORIES,
  type VideoCategory,
} from "@/lib/categories";
import { INPUT_LIMITS } from "@/lib/validation";
import { UploadButton } from "@/utils/uploadthing";

interface StudioVideo {
  id: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  category: string;
  tags: string[];
  views: number;
  createdAt: Date;
}

export function StudioVideoRow({ video }: { video: StudioVideo }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description ?? "");
  const [category, setCategory] = useState<string>(video.category || "General");
  const [tagsInput, setTagsInput] = useState(video.tags.join(", "));
  const [thumbnailUrl, setThumbnailUrl] = useState(video.thumbnailUrl);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setTitle(video.title);
    setDescription(video.description ?? "");
    setCategory(video.category || "General");
    setTagsInput(video.tags.join(", "));
    setThumbnailUrl(video.thumbnailUrl);
  }, [
    video.title,
    video.description,
    video.category,
    video.tags,
    video.thumbnailUrl,
  ]);

  function openEditor() {
    setTitle(video.title);
    setDescription(video.description ?? "");
    setCategory(video.category || "General");
    setTagsInput(video.tags.join(", "));
    setThumbnailUrl(video.thumbnailUrl);
    setError(null);
    setEditing(true);
  }

  function closeEditor() {
    setEditing(false);
    setError(null);
  }

  function handleDelete() {
    setRowError(null);
    startTransition(async () => {
      const res = await deleteVideo(video.id);
      if ("error" in res) {
        setRowError(res.error);
        setConfirming(false);
        return;
      }
      router.refresh();
    });
  }

  function handleSave(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await updateVideo(video.id, {
        title,
        description,
        category,
        tags: normalizeTags(tagsInput),
        thumbnailUrl,
      });
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <>
      <tr className="transition hover:bg-surface-hover/60">
        <td className="px-4 py-3">
          <Link
            href={`/watch/${video.id}`}
            className="group flex items-center gap-3"
          >
            <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-canvas">
              {video.thumbnailUrl ? (
                <Image
                  src={video.thumbnailUrl}
                  alt={video.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted">
                  <PlayIcon size={20} weight="fill" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-1 font-medium text-foreground transition-colors group-hover:text-accent-soft-fg">
                {video.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-border-strong bg-canvas px-2 py-0.5 text-[10px] font-medium text-accent-soft-fg">
                  {video.category}
                </span>
                <p className="line-clamp-1 text-xs text-muted">
                  {video.description || "No description"}
                </p>
              </div>
            </div>
          </Link>
          {rowError && (
            <p className="mt-1.5 text-xs text-red-400">{rowError}</p>
          )}
        </td>

        <td className="hidden px-4 py-3 text-xs text-secondary md:table-cell">
          {formatViews(video.views)}
        </td>

        <td className="hidden px-4 py-3 text-xs text-muted sm:table-cell">
          {new Date(video.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </td>

        <td className="px-4 py-3 text-right">
          {confirming ? (
            <div className="inline-flex items-center gap-2">
              <span className="text-xs font-medium text-muted">Delete?</span>
              <button
                type="button"
                disabled={isPending}
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-500 disabled:opacity-50"
              >
                <CheckIcon size={14} weight="bold" />
                {isPending ? "..." : "Yes"}
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirming(false)}
                className="inline-flex items-center gap-1 rounded-lg border border-border-strong bg-canvas px-2.5 py-1.5 text-xs font-medium text-secondary transition hover:bg-surface-hover"
              >
                <XIcon size={14} weight="bold" />
                Cancel
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={openEditor}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-medium text-secondary transition hover:border-accent/40 hover:text-accent-soft-fg"
              >
                <PencilSimpleIcon size={15} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-medium text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10"
              >
                <TrashIcon size={15} />
                Delete
              </button>
            </div>
          )}
        </td>
      </tr>

      {editing && (
        <tr>
          <td colSpan={4} className="bg-canvas/90 p-5">
            <form
              onSubmit={handleSave}
              className="mx-auto max-w-2xl space-y-4 rounded-xl border border-border-subtle bg-surface p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-foreground">
                  Edit Video Details
                </h3>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="Close editor"
                  className="text-muted hover:text-foreground"
                >
                  <XIcon size={18} />
                </button>
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor={`edit-title-${video.id}`}
                    className="block text-xs text-muted"
                  >
                    Title
                  </label>
                  <span className="text-[11px] text-muted">
                    {title.length}/{INPUT_LIMITS.VIDEO_TITLE_MAX}
                  </span>
                </div>
                <input
                  id={`edit-title-${video.id}`}
                  type="text"
                  required
                  maxLength={INPUT_LIMITS.VIDEO_TITLE_MAX}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-lg border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor={`edit-desc-${video.id}`}
                    className="block text-xs text-muted"
                  >
                    Description
                  </label>
                  <span className="text-[11px] text-muted">
                    {description.length}/{INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
                  </span>
                </div>
                <textarea
                  id={`edit-desc-${video.id}`}
                  rows={3}
                  maxLength={INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`edit-cat-${video.id}`}
                    className="mb-1 block text-xs text-muted"
                  >
                    Category
                  </label>
                  <select
                    id={`edit-cat-${video.id}`}
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as VideoCategory)
                    }
                    className="w-full rounded-lg border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                  >
                    {VIDEO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`edit-tags-${video.id}`}
                    className="mb-1 block text-xs text-muted"
                  >
                    Tags (comma separated)
                  </label>
                  <input
                    id={`edit-tags-${video.id}`}
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full rounded-lg border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {thumbnailUrl && (
                  <div className="relative h-16 w-28 overflow-hidden rounded-lg border border-border-subtle">
                    <Image
                      src={thumbnailUrl}
                      alt="Current thumbnail"
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                )}
                <UploadButton
                  endpoint="thumbnailUploader"
                  appearance={{
                    button:
                      "rounded-full border border-border-strong bg-canvas px-3.5 py-1.5 text-xs font-semibold text-secondary hover:bg-surface-hover h-auto w-auto",
                    allowedContent: "hidden",
                  }}
                  content={{
                    button({ isUploading }) {
                      return isUploading ? "Uploading..." : "Change thumbnail";
                    },
                  }}
                  onClientUploadComplete={(res) => {
                    const nextUrl = res[0]?.ufsUrl;
                    if (nextUrl) setThumbnailUrl(nextUrl);
                  }}
                  onUploadError={(err) =>
                    setError(`Thumbnail upload failed: ${err.message}`)
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="rounded-full border border-border-strong px-4 py-1.5 text-xs text-secondary hover:bg-surface-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-full bg-accent px-5 py-1.5 text-xs font-bold text-accent-ink hover:bg-accent-hover disabled:opacity-50"
                >
                  {isPending ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  );
}
