import { LockSimpleIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getAdminAnalyticsSnapshot } from "@/lib/admin-analytics";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function AdminContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, username: true },
  });

  if (dbUser?.role !== "ADMIN") {
    return (
      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-red-900/50 bg-red-950/40 text-red-400">
            <LockSimpleIcon size={22} weight="bold" />
          </div>
          <h1 className="text-lg font-bold text-white">
            Admin Access Required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            Your account does not have administrator privileges. Promote an
            account locally using{" "}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-emerald-400">
              npx tsx scripts/set-role.ts {dbUser?.username ?? "username"} ADMIN
            </code>
            .
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:bg-zinc-200"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const snapshot = await getAdminAnalyticsSnapshot();

  return (
    <AdminDashboardClient snapshot={snapshot} currentAdminId={dbUser.id} />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-zinc-400">
          Loading admin analytics...
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
