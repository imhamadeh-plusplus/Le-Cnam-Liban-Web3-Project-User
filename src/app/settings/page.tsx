import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SettingsClient } from "@/components/Settings-client";
import { auth } from "@/lib/auth";

async function SettingsContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return <SettingsClient />;
}

export default function SettingsPage() {
  return (
    <main className="flex-1 bg-canvas">
      <Suspense
        fallback={
          <div className="p-6 text-sm text-muted">Loading settings...</div>
        }
      >
        <SettingsContent />
      </Suspense>
    </main>
  );
}
