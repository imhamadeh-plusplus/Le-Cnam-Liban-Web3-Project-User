/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type ToggleLikeResult =
  | { liked: boolean; likeCount: number }
  | { error: "UNAUTHENTICATED" | "NOT_FOUND" | "UNKNOWN" };

export type CommentActionResult =
  | { success: true }
  | { error: "UNAUTHENTICATED" | "EMPTY_CONTENT" | "NOT_FOUND" | "FORBIDDEN" | "UNKNOWN" };

// 1. Toggle Like on a Video
export async function toggleVideoLikeAction(
  videoId: string,
): Promise<ToggleLikeResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "UNAUTHENTICATED" };
  }

  const video = await prisma.video.findUnique({
    where: { id: videoId },
    select: { id: true },
  });

  if (!video) {
    return { error: "NOT_FOUND" };
  }

  const key = {
    userId: session.user.id,
    videoId: video.id,
  };

  try {
    const existing = await prisma.videoLike.findUnique({
      where: { userId_videoId: key },
      select: { id: true },
    });

    let liked: boolean;

    if (existing) {
      await prisma.videoLike.delete({
        where: { userId_videoId: key },
      });
      liked = false;
    } else {
      await prisma.videoLike.create({
        data: key,
      });
      liked = true;
    }

    const likeCount = await prisma.videoLike.count({
      where: { videoId: video.id },
    });

    revalidatePath(`/watch/${video.id}`);
    revalidatePath("/liked");

    return { liked, likeCount };
  } catch {
    return { error: "UNKNOWN" };
  }
}

// 2. Add a Comment or Reply (pass parentId for replies)
export async function addCommentAction(
  videoId: string,
  content: string,
  parentId?: string | null,
): Promise<CommentActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "UNAUTHENTICATED" };
  }

  const trimmed = content.trim();
  if (!trimmed) {
    return { error: "EMPTY_CONTENT" };
  }

  try {
    const video = await prisma.video.findUnique({
      where: { id: videoId },
      select: { id: true },
    });

    if (!video) {
      return { error: "NOT_FOUND" };
    }

    if (parentId) {
      const parent = await prisma.comment.findUnique({
        where: { id: parentId },
        select: { id: true, parentId: true },
      });

      if (!parent) {
        return { error: "NOT_FOUND" };
      }

      // Flatten nested replies to 1 level deep 
      const targetParentId = parent.parentId ?? parent.id;

      await prisma.comment.create({
        data: {
          content: trimmed,
          userId: session.user.id,
          videoId: video.id,
          parentId: targetParentId,
        },
      });
    } else {
      await prisma.comment.create({
        data: {
          content: trimmed,
          userId: session.user.id,
          videoId: video.id,
          parentId: null,
        },
      });
    }

    revalidatePath(`/watch/${video.id}`);
    return { success: true };
  } catch {
    return { error: "UNKNOWN" };
  }
}

// 3. Delete Own Comment / Reply
export async function deleteCommentAction(
  commentId: string,
): Promise<CommentActionResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "UNAUTHENTICATED" };
  }

  try {
    const comment = await prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, videoId: true },
    });

    if (!comment) {
      return { error: "NOT_FOUND" };
    }

    if (comment.userId !== session.user.id) {
      return { error: "FORBIDDEN" };
    }

    await prisma.comment.delete({
      where: { id: comment.id },
    });

    revalidatePath(`/watch/${comment.videoId}`);
    return { success: true };
  } catch {
    return { error: "UNKNOWN" };
  }
}

// 4. Toggle Like on a Comment or Reply
export async function toggleCommentLikeAction(
  commentId: string,
): Promise<ToggleLikeResult> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "UNAUTHENTICATED" };
  }

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, videoId: true },
  });

  if (!comment) {
    return { error: "NOT_FOUND" };
  }

  const key = {
    userId: session.user.id,
    commentId: comment.id,
  };

  try {
    const existing = await prisma.commentLike.findUnique({
      where: { userId_commentId: key },
      select: { id: true },
    });

    let liked: boolean;

    if (existing) {
      await prisma.commentLike.delete({
        where: { userId_commentId: key },
      });
      liked = false;
    } else {
      await prisma.commentLike.create({
        data: key,
      });
      liked = true;
    }

    const likeCount = await prisma.commentLike.count({
      where: { commentId: comment.id },
    });

    revalidatePath(`/watch/${comment.videoId}`);

    return { liked, likeCount };
  } catch {
    return { error: "UNKNOWN" };
  }
}