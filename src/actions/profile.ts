"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isAllowedMediaUrl } from "@/lib/media-url";
import { prisma } from "@/lib/prisma";
import { deleteUploadThingFiles } from "@/lib/uploadthing-server";
import { INPUT_LIMITS } from "@/lib/validation";

export async function updateProfileAction(
  formData: FormData,
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "You must be logged in to update your profile." };
  }

  const name = String(formData.get("name") || "").trim();
  const bio = String(formData.get("bio") || "").trim();

  if (!name) {
    return { error: "Channel name cannot be empty." };
  }
  if (name.length > INPUT_LIMITS.CHANNEL_NAME_MAX) {
    return {
      error: `Channel name must be ${INPUT_LIMITS.CHANNEL_NAME_MAX} characters or fewer.`,
    };
  }
  if (bio.length > INPUT_LIMITS.CHANNEL_BIO_MAX) {
    return {
      error: `Bio must be ${INPUT_LIMITS.CHANNEL_BIO_MAX} characters or fewer.`,
    };
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name,
      bio: bio || null,
    },
    select: { username: true },
  });

  if (updated.username) {
    revalidatePath(`/@${updated.username}`);
  }
  revalidatePath("/", "layout");

  return { success: true };
}

export async function updateAvatarAction(
  imageUrl: string,
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "You must be logged in to update your avatar." };
  }

  const cleanUrl = imageUrl.trim();
  if (!isAllowedMediaUrl(cleanUrl)) {
    return { error: "Invalid avatar image URL." };
  }

  const existing = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { image: true, username: true },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { image: cleanUrl },
    select: { id: true },
  });

  if (existing?.image && existing.image !== cleanUrl) {
    await deleteUploadThingFiles([existing.image]);
  }

  if (existing?.username) {
    revalidatePath(`/@${existing.username}`);
  }
  revalidatePath("/", "layout");

  return { success: true };
}

export async function updateBannerAction(
  bannerUrl: string,
): Promise<{ success: true } | { error: string }> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return { error: "You must be logged in to update your banner." };
  }

  const cleanUrl = bannerUrl.trim();
  if (!isAllowedMediaUrl(cleanUrl)) {
    return { error: "Invalid banner image URL." };
  }

  const existing = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { banner: true, username: true },
  });

  await prisma.user.update({
    where: { id: session.user.id },
    data: { banner: cleanUrl },
    select: { id: true },
  });

  if (existing?.banner && existing.banner !== cleanUrl) {
    await deleteUploadThingFiles([existing.banner]);
  }

  if (existing?.username) {
    revalidatePath(`/@${existing.username}`);
  }
  revalidatePath("/", "layout");

  return { success: true };
}
