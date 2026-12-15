"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  normalizeTags,
  VIDEO_CATEGORIES,
  type VideoCategory,
} from "@/lib/categories";
import { isAllowedMediaUrl } from "@/lib/media-url";
import { prisma } from "@/lib/prisma";
import { checkCooldown } from "@/lib/rate-limit";
import { deleteUploadThingFiles } from "@/lib/uploadthing-server";
import { INPUT_LIMITS } from "@/lib/validation";

export async function deleteVideo(
  videoId: string,
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: "Unauthorized." };
  }

  const video = await prisma.video.findUnique({
    where: { id: videoId },
    select: {
      id: true,
      userId: true,
      videoUrl: true,
      thumbnailUrl: true,
      user: { select: { username: true } },
    },
  });

  if (!video || video.userId !== session.user.id) {
    return { error: "Video not found or unauthorized." };
  }

  await prisma.video.delete({
    where: { id: video.id },
  });

  await deleteUploadThingFiles([video.videoUrl, video.thumbnailUrl]);

  revalidatePath("/studio");
  revalidatePath("/");
  revalidatePath("/explore");
  revalidatePath(`/watch/${video.id}`);
  if (video.user.username) {
    revalidatePath(`/@${video.user.username}`);
  }
  return { success: true };
}

export async function updateVideo(
  videoId: string,
  data: {
    title: string;
    description?: string;
    category?: string;
    tags?: string[];
    thumbnailUrl?: string | null;
  },
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { error: "Unauthorized." };
  }

  const title = data.title.trim();
  if (!title) {
    return { error: "Title cannot be empty." };
  }
  if (title.length > INPUT_LIMITS.VIDEO_TITLE_MAX) {
    return {
      error: `Title must be ${INPUT_LIMITS.VIDEO_TITLE_MAX} characters or fewer.`,
    };
  }

  const description = data.description?.trim() || null;
  if (description && description.length > INPUT_LIMITS.VIDEO_DESCRIPTION_MAX) {
    return {
      error: `Description must be ${INPUT_LIMITS.VIDEO_DESCRIPTION_MAX} characters or fewer.`,
    };
  }

  let validatedThumbnail: string | null | undefined;
  if (data.thumbnailUrl !== undefined) {
    const cleanThumb = data.thumbnailUrl?.trim() || null;
    if (cleanThumb && !isAllowedMediaUrl(cleanThumb)) {
      return { error: "Invalid thumbnail URL." };
    }
    validatedThumbnail = cleanThumb;
  }

  const existing = await prisma.video.findUnique({
    where: { id: videoId },
    select: {
      id: true,
      userId: true,
      thumbnailUrl: true,
      user: { select: { username: true } },
    },
  });

  if (!existing || existing.userId !== session.user.id) {
    return { error: "Video not found or unauthorized." };
  }

  const validCategory = VIDEO_CATEGORIES.includes(
    data.category as VideoCategory,
  )
    ? (data.category as string)
    : "General";

  await prisma.video.update({
    where: { id: existing.id },
    data: {
      title,
      description,
      category: validCategory,
      tags: normalizeTags(data.tags ?? []),
      ...(validatedThumbnail !== undefined
        ? { thumbnailUrl: validatedThumbnail }
        : {}),
    },
  });

  if (
    validatedThumbnail !== undefined &&
    existing.thumbnailUrl &&
    existing.thumbnailUrl !== validatedThumbnail
  ) {
    await deleteUploadThingFiles([existing.thumbnailUrl]);
  }

  revalidatePath("/studio");
  revalidatePath("/");
  revalidatePath(`/watch/${existing.id}`);
  if (existing.user.username) {
    revalidatePath(`/@${existing.user.username}`);
  }
  return { success: true };
}

export async function recordVideoView(videoId: string) {
  const cleanId = videoId.trim();
  if (!cleanId) return;

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({
      headers: reqHeaders,
    });

    const viewerKey =
      session?.user?.id ??
      reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      reqHeaders.get("x-real-ip") ??
      "anonymous";

    const waitSeconds = checkCooldown(`view:${viewerKey}:${cleanId}`, 60_000);
    if (waitSeconds > 0) {
      return;
    }

    const updated = await prisma.video.updateMany({
      where: { id: cleanId },
      data: { views: { increment: 1 } },
    });

    if (updated.count === 0) {
      return;
    }

    if (session?.user?.id) {
      await prisma.watchHistory.upsert({
        where: {
          userId_videoId: {
            userId: session.user.id,
            videoId: cleanId,
          },
        },
        update: { watchedAt: new Date() },
        create: {
          userId: session.user.id,
          videoId: cleanId,
        },
      });
    }
  } catch (err) {
    console.error("[recordVideoView] failed:", err);
  }
}
