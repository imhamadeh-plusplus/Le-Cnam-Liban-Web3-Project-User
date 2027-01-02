import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StudioVideoRow } from "@/components/StudioVideoRow";
import VideoUploadForm from "@/components/VideoUploadForm";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function StudioContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }
  const isAdmin =
    (session.user as { role?: string }).role?.toLowerCase() === "admin";
  const videoWhere = isAdmin ? undefined : { userId: session.user.id };

  const [myVideos, totalVideos] = await Promise.all([
    prisma.video.findMany({
      where: videoWhere,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        userId: true,
        title: true,
        description: true,
        thumbnailUrl: true,
        category: true,
        tags: true,
        views: true,
        createdAt: true,
      },
    }),
    prisma.video.count({
      where: videoWhere,
    }),
  ]);

  return (
    <>
      <div className="border-b border-border-subtle bg-canvas px-6 py-4">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-foreground">
                Channel Content
              </h1>
              <p className="text-xs text-muted">
                Manage your uploaded videos ({totalVideos})
              </p>
            </div>
            <span className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-accent-ink transition hover:bg-accent-hover">
              + Upload Video
            </span>
          </summary>

          <div className="mt-4">
            <VideoUploadForm />
          </div>
        </details>
      </div>

      <main className="flex-1 p-6">
        {myVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle py-20 text-center">
            <p className="text-base font-semibold text-secondary">
              You haven&apos;t uploaded any videos yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Click &quot;+ Upload Video&quot; in the top right to publish your
              first video.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-hover/60 text-xs uppercase text-muted">
                <tr>
                  <th className="px-4 py-3">Video</th>
                  <th className="hidden px-4 py-3 md:table-cell">Views</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {myVideos.map((video) => (
                  <StudioVideoRow key={video.id} video={video} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}

export default function StudioPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted">Loading your videos...</div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
