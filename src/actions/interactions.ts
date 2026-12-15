"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkCooldown } from "@/lib/rate-limit";
import { INPUT_LIMITS } from "@/lib/validation";

export type VideoReaction = "like" | "dislike" | null;

export type SetVideoReactionResult =
  | { reaction: VideoReaction; likeCount: number; dislikeCount: number }
  | { error: "UNAUTHENTICATED" | "NOT_FOUND" | "INVALID" | "UNKNOWN" };

export type ToggleLikeResult =
  | { liked: boolean; likeCount: number }
  | { error: "UNAUTHENTICATED" | "NOT_FOUND" | "UNKNOWN" };

export type CommentActionResult =
  | { success: true }
  | {
      error:
        | "UNAUTHENTICATED"
        | "EMPTY_CONTENT"
        | "TOO_LONG"
        | "RATE_LIMITED"
        | "NOT_FOUND"
        | "FORBIDDEN"
        | "UNKNOWN";
    };

export async function setVideoReactionAction(
  videoId: string,
  target: "like" | "dislike",
): Promise<SetVideoReactionResult> {
  if (target !== "like" && target !== "dislike") {
    return { error: "INVALID" };
  }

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
  const wantDislike = target === "dislike";

  try {
    const { reaction, likeCount, dislikeCount } = await prisma.$transaction(
      async (tx) => {
        const existing = await tx.videoLike.findUnique({
          where: { userId_videoId: key },
          select: { id: true, isDislike: true },
        });

        let nextReaction: VideoReaction;

        if (existing) {
          if (existing.isDislike === wantDislike) {
            await tx.videoLike.delete({
              where: { userId_videoId: key },
            });
            nextReaction = null;
          } else {
            await tx.videoLike.update({
              where: { userId_videoId: key },
              data: { isDislike: wantDislike },
            });
            nextReaction = target;
          }
        } else {
          await tx.videoLike.create({
            data: { ...key, isDislike: wantDislike },
          });
          nextReaction = target;
        }

        const [likes, dislikes] = await Promise.all([
          tx.videoLike.count({
            where: { videoId: video.id, isDislike: false },
          }),
          tx.videoLike.count({
            where: { videoId: video.id, isDislike: true },
          }),
          tx.aiFeedCache.deleteMany({
            where: { userId: session.user.id },
          }),
        ]);

        return {
          reaction: nextReaction,
          likeCount: likes,
          dislikeCount: dislikes,
        };
      },
    );

    revalidatePath(`/watch/${video.id}`);
    revalidatePath("/liked");

    return { reaction, likeCount, dislikeCount };
  } catch (err) {
    console.error("[setVideoReactionAction] failed:", err);
    return { error: "UNKNOWN" };
  }
}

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

  if (trimmed.length > INPUT_LIMITS.COMMENT_MAX) {
    return { error: "TOO_LONG" };
  }

  const waitSeconds = checkCooldown(`comment:${session.user.id}`, 2_000);
  if (waitSeconds > 0) {
    return { error: "RATE_LIMITED" };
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
        select: { id: true, parentId: true, videoId: true },
      });

      if (!parent || parent.videoId !== video.id) {
        return { error: "NOT_FOUND" };
      }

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
  } catch (err) {
    console.error("[addCommentAction] failed:", err);
    return { error: "UNKNOWN" };
  }
}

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
  } catch (err) {
    console.error("[deleteCommentAction] failed:", err);
    return { error: "UNKNOWN" };
  }
}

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
    const { liked, likeCount } = await prisma.$transaction(async (tx) => {
      const existing = await tx.commentLike.findUnique({
        where: { userId_commentId: key },
        select: { id: true },
      });

      let nextLiked: boolean;

      if (existing) {
        await tx.commentLike.delete({
          where: { userId_commentId: key },
        });
        nextLiked = false;
      } else {
        await tx.commentLike.create({
          data: key,
        });
        nextLiked = true;
      }

      const count = await tx.commentLike.count({
        where: { commentId: comment.id },
      });

      return { liked: nextLiked, likeCount: count };
    });

    revalidatePath(`/watch/${comment.videoId}`);

    return { liked, likeCount };
  } catch (err) {
    console.error("[toggleCommentLikeAction] failed:", err);
    return { error: "UNKNOWN" };
  }
}
