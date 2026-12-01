"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createVideo } from "@/actions/media";
import { UploadButton } from "@/utils/uploadthing";

export default function VideoUploadForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [saving, setSaving] = useState(false);

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !videoUrl) return;

    setSaving(true);
    try {
      await createVideo({ title, description, videoUrl, thumbnailUrl });
      setTitle("");
      setDescription("");
      setVideoUrl("");
      setThumbnailUrl("");
      router.refresh();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to publish video");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handlePublish}
      className="space-y-4 max-w-lg rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100"
    >
      <h2 className="text-lg font-bold">Upload Video</h2>

      <input
        type="text"
        placeholder="Video title *"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500"
        required
      />

      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500"
        rows={3}
      />

      <div>
        <p className="mb-2 text-xs font-medium text-zinc-400">
          1. Video File *
        </p>
        <UploadButton
          endpoint="videoUploader"
          onClientUploadComplete={(res) => setVideoUrl(res[0].ufsUrl)}
          onUploadError={(err) => alert(`Video upload failed: ${err.message}`)}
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
          onClientUploadComplete={(res) => setThumbnailUrl(res[0].ufsUrl)}
          onUploadError={(err) =>
            alert(`Thumbnail upload failed: ${err.message}`)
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
        disabled={!videoUrl || !title || saving}
        className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-bold text-black transition hover:bg-emerald-400 disabled:opacity-50"
      >
        {saving ? "Publishing..." : "Publish Video"}
      </button>
    </form>
  );
}
