import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/auth";

const f = createUploadthing();

async function requireUploadUser({ req }: { req: Request }) {
  const session = await auth.api.getSession({
    headers: req.headers,
  });

  if (!session?.user?.id) {
    throw new UploadThingError("Unauthorized");
  }

  return { userId: session.user.id };
}

export const ourFileRouter = {
  videoUploader: f({
    video: { maxFileSize: "64MB", maxFileCount: 1 },
  })
    .middleware(requireUploadUser)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),

  thumbnailUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(requireUploadUser)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),

  avatarUploader: f({
    image: { maxFileSize: "4MB", maxFileCount: 1 },
  })
    .middleware(requireUploadUser)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
