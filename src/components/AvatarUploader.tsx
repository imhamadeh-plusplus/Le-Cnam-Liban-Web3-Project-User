"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { updateAvatarAction, updateBannerAction } from "@/actions/profile";
import { UploadButton } from "@/utils/uploadthing";

export function AvatarUploader({
  currentImage,
  name,
  isOwner,
}: {
  currentImage: string | null;
  name: string;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [image, setImage] = useState(currentImage);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setImage(currentImage);
  }, [currentImage]);

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      {image ? (
        <Image
          src={image}
          alt={name}
          width={96}
          height={96}
          className="h-24 w-24 shrink-0 rounded-full border-4 border-canvas object-cover"
        />
      ) : (
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-canvas bg-accent text-3xl font-extrabold text-accent-ink">
          {name.charAt(0).toUpperCase()}
        </div>
      )}

      {isOwner && (
        <>
          <UploadButton
            endpoint="avatarUploader"
            appearance={{
              button:
                "rounded-full border border-border-strong bg-surface px-3 py-1 text-[11px] font-semibold text-secondary hover:bg-surface-hover h-auto w-auto ut-uploading:opacity-50",
              allowedContent: "hidden",
            }}
            content={{
              button({ isUploading }) {
                return isUploading ? "Uploading..." : "Change avatar";
              },
            }}
            onClientUploadComplete={async (res) => {
              const newUrl = res[0]?.ufsUrl;
              if (!newUrl) return;
              const prevImage = image;
              setError(null);
              setImage(newUrl);

              const result = await updateAvatarAction(newUrl);
              if ("error" in result && result.error) {
                setImage(prevImage);
                setError(result.error);
                return;
              }
              router.refresh();
            }}
            onUploadError={(err) => setError(`Upload failed: ${err.message}`)}
          />
          {error && (
            <p className="max-w-36 text-center text-[11px] text-red-400">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export function BannerUploader({
  currentBanner,
  name,
  isOwner,
}: {
  currentBanner: string | null;
  name: string;
  isOwner: boolean;
}) {
  const router = useRouter();
  const [banner, setBanner] = useState(currentBanner);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBanner(currentBanner);
  }, [currentBanner]);

  return (
    <div className="relative h-36 w-full overflow-hidden border-b border-border-subtle">
      {banner ? (
        <Image
          src={banner}
          alt={`${name} banner`}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      ) : (
        <div className="h-full w-full bg-linear-to-r from-surface via-accent-soft to-surface" />
      )}

      {isOwner && (
        <div className="absolute right-4 bottom-3 z-10 flex flex-col items-end gap-1">
          <UploadButton
            endpoint="thumbnailUploader"
            appearance={{
              button:
                "rounded-full border border-border-strong bg-canvas/75 px-3.5 py-1.5 text-xs font-semibold text-foreground backdrop-blur-sm hover:bg-surface h-auto w-auto ut-uploading:opacity-50",
              allowedContent: "hidden",
            }}
            content={{
              button({ isUploading }) {
                return isUploading ? "Uploading..." : "Change banner";
              },
            }}
            onClientUploadComplete={async (res) => {
              const newUrl = res[0]?.ufsUrl;
              if (!newUrl) return;
              const prevBanner = banner;
              setError(null);
              setBanner(newUrl);

              const result = await updateBannerAction(newUrl);
              if ("error" in result && result.error) {
                setBanner(prevBanner);
                setError(result.error);
                return;
              }
              router.refresh();
            }}
            onUploadError={(err) => setError(`Upload failed: ${err.message}`)}
          />
          {error && (
            <p className="rounded bg-canvas/80 px-2 py-0.5 text-[11px] text-red-400">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
