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

function UploadingBar({ label }: { label: string }) {
  return (
    <div className="mt-2.5 space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-secondary">{label}</span>
        <span className="text-[11px] text-muted">In progress...</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full border border-border-subtle bg-canvas">
        <div className="h-full w-2/3 animate-pulse rounded-full bg-accent" />
      </div>
    </div>
  );
}

export default function VideoUploadForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<VideoCategory>("General");
  const [tagsInput, setTagsInput] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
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
      className="max-w-xl space-y-4 rounded-xl border border-border-subtle bg-surface p-6 text-foreground"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Upload Video</h2>
        <button
          type="button"
          onClick={handleAiAutoTag}
          disabled={aiLoading || !title.trim()}
          className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-soft-fg transition hover:opacity-90 disabled:opacity-40"
        >
          <SparkleIcon size={14} weight="fill" />
          {aiLoading ? "Analyzing..." : "AI Auto-Tag"}
        </button>
      </div>

      {publishedVideo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent-soft px-3.5 py-2.5 text-xs text-accent-soft-fg">
          <div className="flex items-center gap-2">
            <CheckCircleIcon size={16} weight="fill" className="shrink-0" />
            <span>
              Published{" "}
              <strong className="text-foreground">
                {publishedVideo.title}
              </strong>
            </span>
          </div>
          <Link
            href={`/watch/${publishedVideo.id}`}
            className="rounded-full bg-accent px-3 py-1 font-bold text-accent-ink transition hover:bg-accent-hover"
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
        <p className="rounded-lg border border-border-subtle bg-canvas px-3 py-2 text-xs text-accent-soft-fg">
          {aiMessage}
        </p>
      )}

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="upload-title"
            className="block text-xs font-medium text-muted"
          >
            Video Title *
          </label>
          <span className="text-[11px] text-muted">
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
          className="w-full rounded-lg border border-border-strong bg-canvas p-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          required
        />
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between">
          <label
            htmlFor="upload-description"
            className="block text-xs font-medium text-muted"
          >
            Description
          </label>
          <span className="text-[11px] text-muted">
            {description.length}/{INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
          </span>
        </div>
        <textarea
          id="upload-description"
          placeholder="Description (optional)"
          maxLength={INPUT_LIMITS.VIDEO_DESCRIPTION_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-border-strong bg-canvas p-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="upload-category"
            className="mb-1 block text-xs font-medium text-muted"
          >
            Category
          </label>
          <select
            id="upload-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as VideoCategory)}
            className="w-full rounded-lg border border-border-strong bg-canvas p-2.5 text-sm text-foreground focus:border-accent focus:outline-none"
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
            className="mb-1 block text-xs font-medium text-muted"
          >
            Tags (comma separated)
          </label>
          <input
            id="upload-tags"
            type="text"
            placeholder="nextjs, tutorial, coding"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="w-full rounded-lg border border-border-strong bg-canvas p-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {parsedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {parsedTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-accent/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-medium text-accent-soft-fg"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div>
        <p className="mb-2 text-xs font-medium text-muted">1. Video File *</p>
        <UploadButton
          endpoint="videoUploader"
          appearance={{
            container: "flex flex-col items-start gap-2",
            button:
              "ut-button h-auto w-auto rounded-full border border-border-strong bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:bg-accent-hover ut-uploading:bg-surface ut-uploading:text-foreground ut-uploading:opacity-100",
            allowedContent: "text-[11px] text-muted",
          }}
          content={{
            button({ isUploading }) {
              return isUploading ? "Uploading video..." : "Choose video";
            },
          }}
          onUploadBegin={() => {
            setUploadingVideo(true);
            setFormError(null);
          }}
          onClientUploadComplete={(res) => {
            setUploadingVideo(false);
            const url = res[0]?.ufsUrl;
            if (url) {
              setVideoUrl(url);
            }
          }}
          onUploadError={(err) => {
            setUploadingVideo(false);
            setFormError(`Video upload failed: ${err.message}`);
          }}
        />
        {uploadingVideo && <UploadingBar label="Uploading video to storage" />}
        {videoUrl && (
          <div className="mt-3 space-y-1.5">
            <video
              src={videoUrl}
              controls
              className="max-h-60 w-full rounded-lg border border-border-subtle bg-canvas"
            >
              <track kind="captions" />
            </video>
            <button
              type="button"
              onClick={() => setVideoUrl("")}
              className="text-xs font-medium text-muted transition hover:text-foreground"
            >
              Remove video
            </button>
          </div>
        )}
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-muted">
          2. Thumbnail Image
        </p>
        <UploadButton
          endpoint="thumbnailUploader"
          appearance={{
            container: "flex flex-col items-start gap-2",
            button:
              "ut-button h-auto w-auto rounded-full border border-border-strong bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:bg-accent-hover ut-uploading:bg-surface ut-uploading:text-foreground ut-uploading:opacity-100",
            allowedContent: "text-[11px] text-muted",
          }}
          content={{
            button({ isUploading }) {
              return isUploading
                ? "Uploading thumbnail..."
                : "Choose thumbnail";
            },
          }}
          onUploadBegin={() => {
            setUploadingThumb(true);
            setFormError(null);
          }}
          onClientUploadComplete={(res) => {
            setUploadingThumb(false);
            const url = res[0]?.ufsUrl;
            if (url) {
              setThumbnailUrl(url);
            }
          }}
          onUploadError={(err) => {
            setUploadingThumb(false);
            setFormError(`Thumbnail upload failed: ${err.message}`);
          }}
        />
        {uploadingThumb && (
          <UploadingBar label="Uploading thumbnail to storage" />
        )}
        {thumbnailUrl && (
          <div className="mt-3 space-y-1.5">
            <div className="relative aspect-video w-48 overflow-hidden rounded-lg border border-border-subtle">
              <Image
                src={thumbnailUrl}
                alt="Thumbnail preview"
                fill
                sizes="192px"
                className="object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => setThumbnailUrl("")}
              className="text-xs font-medium text-muted transition hover:text-foreground"
            >
              Remove thumbnail
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={
          !videoUrl ||
          !title.trim() ||
          saving ||
          uploadingVideo ||
          uploadingThumb
        }
        className="w-full rounded-lg bg-accent py-2.5 text-sm font-bold text-accent-ink transition hover:bg-accent-hover disabled:opacity-50"
      >
        {saving ? "Publishing..." : "Publish Video"}
      </button>
    </form>
  );
}
