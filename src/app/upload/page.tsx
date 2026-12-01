/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowLeftIcon, LockSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { auth } from "@/lib/auth";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import VideoUploadForm from "@/components/VideoUploadForm";

async function UploadContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-emerald-400">
            <LockSimpleIcon size={22} weight="bold" />
          </div>
          <h1 className="text-lg font-bold text-white">Sign in to upload</h1>
          <p className="mt-2 text-sm text-zinc-400">
            You need to be signed in to publish videos to your channel.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              Back to feed
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-emerald-400"
          >
            <ArrowLeftIcon size={16} weight="bold" />
            Back to feed
          </Link>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
            Upload video
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Publishing as{" "}
            <span className="font-medium text-zinc-200">
              {session.user.name}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <VideoUploadForm />
        </div>
      </div>
    </main>
  );
}

export default function UploadPage() {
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
            <div className="p-6 text-sm text-zinc-400">Loading studio...</div>
          }
        >
          <UploadContent />
        </Suspense>
      </div>
    </div>
  );
}
