/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function deleteVideo(videoId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const video = await prisma.video.findUnique({
    where: { id: videoId },
  });

  if (!video || video.userId !== session.user.id) {
    throw new Error("Video not found or unauthorized");
  }

  await prisma.video.delete({
    where: { id: videoId },
  });

  revalidatePath("/studio");
  revalidatePath("/");
  revalidatePath(`/watch/${videoId}`);
}