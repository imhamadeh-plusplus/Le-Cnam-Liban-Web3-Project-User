/** biome-ignore-all assist/source/organizeImports: <ignoring extension> */
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SignOutButton } from "@/components/Sign-out-btn";
import { SearchBar } from "@/components/Search-bar";
import { NavbarLeft } from "@/components/Navbar-left";
import { UserMenu } from "@/components/User-menu";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";

async function NavbarAuth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { username: true, image: true },
    });

    const channelHref = dbUser?.username ? `/@${dbUser.username}` : "/channel";

    return (
      <div className="flex items-center gap-3 shrink-0">
        <UserMenu
          name={session.user.name}
          username={dbUser?.username ?? null}
          image={dbUser?.image ?? null}
          channelHref={channelHref}
        />
        <Link
          href="/upload"
          className="flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-ink hover:bg-accent-hover transition-colors"
        >
          <PlusIcon size={14} weight="bold" />
          <span>Upload</span>
        </Link>
        <SignOutButton />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <Link
        href="/login"
        className="rounded-full border border-border-strong px-4 py-1.5 text-sm font-semibold text-foreground hover:bg-surface-hover transition-colors"
      >
        Log In
      </Link>
      <Link
        href="/signup"
        className="rounded-full bg-pill-active px-4 py-1.5 text-sm font-bold text-pill-active-fg hover:opacity-90 transition-opacity"
      >
        Sign Up
      </Link>
    </div>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between gap-4 border-b border-border-subtle bg-canvas/90 px-4 backdrop-blur-md">
      <NavbarLeft />

      <div className="flex-1 max-w-xl mx-auto">
        <Suspense
          fallback={
            <div className="h-9.5 w-full rounded-full border border-border-subtle bg-surface" />
          }
        >
          <SearchBar />
        </Suspense>
      </div>

      <Suspense
        fallback={
          <div className="h-8 w-24 animate-pulse rounded-full bg-surface" />
        }
      >
        <NavbarAuth />
      </Suspense>
    </header>
  );
}
