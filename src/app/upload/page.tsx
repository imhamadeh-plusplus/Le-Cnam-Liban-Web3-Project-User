import { ArrowLeftIcon, LockSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import VideoUploadForm from "@/components/VideoUploadForm";
import { auth } from "@/lib/auth";

async function UploadContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-border-subtle bg-canvas text-accent-soft-fg">
            <LockSimpleIcon size={22} weight="bold" />
          </div>
          <h1 className="text-lg font-bold text-foreground">
            Sign in to upload
          </h1>
          <p className="mt-2 text-sm text-muted">
            You need to be signed in to publish videos to your channel.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="rounded-full bg-pill-active px-5 py-2 text-xs font-bold text-pill-active-fg transition-opacity hover:opacity-90"
            >
              Log In
            </Link>
            <Link
              href="/"
              className="rounded-full border border-border-strong bg-canvas px-4 py-2 text-xs font-semibold text-secondary transition-colors hover:bg-surface-hover hover:text-foreground"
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
            className="inline-flex items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-accent-soft-fg"
          >
            <ArrowLeftIcon size={16} weight="bold" />
            Back to feed
          </Link>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-foreground">
            Upload video
          </h1>
          <p className="mt-1 text-sm text-muted">
            Publishing as{" "}
            <span className="font-medium text-secondary">
              {session.user.name}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6">
          <VideoUploadForm />
        </div>
      </div>
    </main>
  );
}

export default function UploadPage() {
  return (
    <Suspense
      fallback={<div className="p-6 text-sm text-muted">Loading studio...</div>}
    >
      <UploadContent />
    </Suspense>
  );
}
