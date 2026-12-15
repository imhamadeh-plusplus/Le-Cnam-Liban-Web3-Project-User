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

  const [myVideos, totalVideos] = await Promise.all([
    prisma.video.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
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
      where: { userId: session.user.id },
    }),
  ]);

  return (
    <>
      <div className="border-b border-zinc-800 bg-black px-6 py-4">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between">
            <div>
              <h1 className="text-lg font-bold text-zinc-100">
                Channel Content
              </h1>
              <p className="text-xs text-zinc-400">
                Manage your uploaded videos ({totalVideos})
              </p>
            </div>
            <span className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-black transition hover:bg-emerald-400">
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
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-20 text-center">
            <p className="text-base font-semibold text-zinc-300">
              You haven&apos;t uploaded any videos yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Click &quot;+ Upload Video&quot; in the top right to publish your
              first video.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-900/60 text-xs uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Video</th>
                  <th className="hidden px-4 py-3 md:table-cell">Views</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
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
        <div className="p-6 text-sm text-zinc-400">Loading your videos...</div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
