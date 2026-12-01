"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function createVideo(data: {
  title: string;
  description?: string;
  videoUrl: string;
  thumbnailUrl?: string;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    throw new Error("You must be signed in to upload a video.");
  }

  const video = await prisma.video.create({
    data: {
      title: data.title,
      description: data.description || null,
      videoUrl: data.videoUrl,
      thumbnailUrl: data.thumbnailUrl || null,
      userId: session.user.id,
    },
  });

  revalidatePath("/");
  return video;
}

export async function updateUserAvatar(imageUrl: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user?.id) {
    throw new Error("You must be signed in to update your avatar.");
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { image: imageUrl },
  });

  revalidatePath("/");
  return user;
}
