import { ClockCounterClockwiseIcon } from "@phosphor-icons/react/dist/ssr";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { VideoCard } from "@/components/Video-card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PUBLIC_USER_SELECT } from "@/lib/validation";

async function HistoryFeed() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const historyRecords = await prisma.watchHistory.findMany({
    where: { userId: session.user.id },
    orderBy: { watchedAt: "desc" },
    include: {
      video: {
        include: { user: { select: PUBLIC_USER_SELECT } },
      },
    },
    take: 36,
  });

  return (
    <>
      <div className="border-b border-border-subtle bg-canvas px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/30 bg-accent-soft text-accent-soft-fg">
            <ClockCounterClockwiseIcon size={18} weight="bold" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">Watch History</h1>
            <p className="text-xs text-muted">
              Recently watched videos ({historyRecords.length}) &bull; Used to
              power your AI recommendations
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 p-6">
        {historyRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-subtle py-20 text-center">
            <p className="text-base font-semibold text-secondary">
              No watch history yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Videos you watch will show up here and personalize your Home feed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {historyRecords.map((record) => (
              <VideoCard key={record.id} video={record.video} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}

export default function HistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted">Loading history...</div>
      }
    >
      <HistoryFeed />
    </Suspense>
  );
}
