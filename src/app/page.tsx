/** biome-ignore-all lint/style/useImportType: <ignoring extension> */
/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import VideoUploadForm from "@/components/VideoUploadForm";

async function HomeFeed() {
  const [videos, session] = await Promise.all([
    prisma.video.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
    }),
    auth.api.getSession({
      headers: await headers(),
    }),
  ]);

  return (
    <>
      <div className="border-b border-zinc-800 bg-black px-6 py-3">
        {session?.user ? (
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between">
              <span className="inline-block rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1 text-xs font-medium text-zinc-400">
                All Videos ({videos.length})
              </span>
              <span className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-bold text-black transition hover:bg-emerald-400">
                + Upload Video
              </span>
            </summary>

            <div className="mt-4">
              <VideoUploadForm />
            </div>
          </details>
        ) : (
          <div className="flex items-center justify-between">
            <span className="inline-block rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1 text-xs font-medium text-zinc-400">
              All Videos ({videos.length})
            </span>
            <span className="text-xs text-zinc-400">
              Sign in to upload a video
            </span>
          </div>
        )}
      </div>

      <main className="flex-1 p-6">
        {videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 py-20 text-center">
            <p className="text-base font-semibold text-zinc-300">
              No videos uploaded yet
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Sign in and click &quot;+ Upload Video&quot; above to publish your
              first one.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-screen w-full bg-black text-zinc-100 font-sans">
      <Suspense
        fallback={
          <aside className="h-screen w-64 shrink-0 border-r border-zinc-800 bg-black" />
        }
      >
        <Sidebar />
      </Suspense>

      <div className="flex flex-1 flex-col min-w-0">
        <Navbar />
        <Suspense
          fallback={
            <div className="p-6 text-sm text-zinc-400">Loading videos...</div>
          }
        >
          <HomeFeed />
        </Suspense>
      </div>
    </div>
  );
}
