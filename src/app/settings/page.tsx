import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/Settings-client";
import { auth } from "@/lib/auth";

export default async function SettingsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  return (
    <main className="flex-1 bg-canvas">
      <SettingsClient />
    </main>
  );
}
