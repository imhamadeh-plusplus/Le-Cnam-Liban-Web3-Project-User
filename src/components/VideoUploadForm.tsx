"use client";

import { CheckCircleIcon, SparkleIcon } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { createVideo, suggestVideoMetadataAction } from "@/actions/media";
import {
  normalizeTags,
  VIDEO_CATEGORIES,
  type VideoCategory,
} from "@/lib/categories";
import { INPUT_LIMITS } from "@/lib/validation";
import { UploadButton } from "@/utils/uploadthing";

export default function VideoUploadForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<VideoCategory>("General");
  const [tagsInput, setTagsInput] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [publishedVideo, setPublishedVideo] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const parsedTags = normalizeTags(tagsInput);

  async function handleAiAutoTag() {
    if (!title.trim()) {
      setAiMessage("Enter a title first so Gemini can suggest tags.");
      return;
    }
    setAiLoading(true);
    setAiMessage(null);
    const res = await suggestVideoMetadataAction(title, description);
    setAiLoading(false);

    if ("error" in res) {
      setAiMessage(res.error);
      return;
    }
    setCategory(res.category);
    setTagsInput(res.tags.join(", "));
    setAiMessage("Category & tags suggested by Gemini AI.");
  }

  async function handlePublish(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || !videoUrl) return;

    setSaving(true);
    setFormError(null);
    setPublishedVideo(null);

    try {
      const res = await createVideo({
        title: trimmedTitle,
        description,
        category,
        tags: parsedTags,
        videoUrl,
        thumbnailUrl,
      });

      if ("error" in res) {
        setFormError(res.error);
        return;
      }

      setTitle("");
      setDescription("");
      setCategory("General");
      setTagsInput("");
      setVideoUrl("");
      setThumbnailUrl("");
      setAiMessage(null);
      setPublishedVideo(res.video);
      router.refresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to publish video",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handlePublish}
      className="space-y-4 max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Upload Video</h2>
        <button
          type="button"
          onClick={handleAiAutoTag}
          disabled={aiLoading || !title.trim()}
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-40"
        >
          <SparkleIcon size={14} weight="fill" />
          {aiLoading ? "Analyzing..." : "AI Auto-Tag"}
        </button>
      </div>

      {publishedVideo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircleIcon size={16} weight="fill" className="shrink-0" />
            <span>
              Published{" "}
              <strong className="text-white">{publishedVideo.title}</strong>
            </span>
          </div>
          <Link
            href={`/watch/${publishedVideo.id}`}
            className="rounded-full bg-emerald-500 px-3 py-1 font-bold text-black hover:bg-emerald-400 transition"
          >
            Watch video
          </Link>
        </div>
      )}

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-red-900/50 bg-red-950/40 px-3 py-2 text-xs text-red-300"
        >
          {formError}
        </p>
      )}

      {aiMessage && (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-emerald-400">
          {aiMessage}
        </p>
      )}

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="upload-title"
            className="block text-xs font-medium text-zinc-400"
          >
            Video Title *
          </label>
          <span className="text-[11px] text-zinc-500">
            {title.length}/{INPUT_LIMITS.VIDEO_TITLE_MAX}
          </span>
        </div>
        <input
          id="upload-title"
          type="text"
          placeholder="Video title *"
          maxLength={INPUT_LIMITS.VIDEO_TITLE_MAX}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          required
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="upload-description"
            className="block text-xs font-medium text-zinc-400"
          >
            Description
          </label>
          <span className="text-[11px] text-zinc-500">
            {description.length}/{INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
          </span>
        </div>
        <textarea
          id="upload-description"
          placeholder="Description (optional)"
          maxLength={INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="upload-category"
            className="mb-1 block text-xs font-medium text-zinc-400"
          >
            Category
          </label>
          <select
            id="upload-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as VideoCategory)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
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
            htmlFor="upload-tags"
            className="mb-1 block text-xs font-medium text-zinc-400"
          >
            Tags (comma separated)
          </label>
          <input
            id="upload-tags"
            type="text"
            placeholder="nextjs, tutorial, coding"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      {parsedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {parsedTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div>
        <p className="mb-2 text-xs font-medium text-zinc-400">
          1. Video File *
        </p>
        <UploadButton
          endpoint="videoUploader"
          onClientUploadComplete={(res) => {
            const url = res[0]?.ufsUrl;
            if (url) {
              setVideoUrl(url);
              setFormError(null);
            }
          }}
          onUploadError={(err) =>
            setFormError(`Video upload failed: ${err.message}`)
          }
        />
        {videoUrl && (
          <video
            src={videoUrl}
            controls
            className="mt-3 max-h-60 w-full rounded-lg"
          >
            <track kind="captions" />
          </video>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-zinc-400">
          2. Thumbnail Image
        </p>
        <UploadButton
          endpoint="thumbnailUploader"
          onClientUploadComplete={(res) => {
            const url = res[0]?.ufsUrl;
            if (url) {
              setThumbnailUrl(url);
              setFormError(null);
            }
          }}
          onUploadError={(err) =>
            setFormError(`Thumbnail upload failed: ${err.message}`)
          }
        />
        {thumbnailUrl && (
          <div className="relative mt-3 aspect-video w-48 overflow-hidden rounded-lg border border-zinc-800">
            <Image
              src={thumbnailUrl}
              alt="Thumbnail preview"
              fill
              sizes="192px"
              className="object-cover"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={!videoUrl || !title.trim() || saving}
        className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
      >
        {saving ? "Publishing..." : "Publish Video"}
      </button>
    </form>
  );
}
